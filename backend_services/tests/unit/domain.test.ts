import { LedgerEntryStatus, LedgerEntryType } from '@prisma/client';
import { describe, expect, it } from 'vitest';
import { completeWithdrawal, creditUserBalance, lockWithdrawalAmount, refundWithdrawal } from '../../src/lib/balances';
import { asMoneyString, decimalToNumber, roundMoney } from '../../src/lib/money';
import { tierAtLeast, tierBenefits, tierPrice } from '../../src/lib/subscriptions';

type BalanceState = {
  userId: string;
  availableUsdc: string;
  lockedUsdc: string;
  lifetimeEarnedUsdc: string;
  lifetimeWithdrawnUsdc: string;
};

type LedgerState = {
  id: string;
  userId: string;
  type: LedgerEntryType;
  status: LedgerEntryStatus;
  amountUsdc: string;
  referenceType?: string | null;
  referenceId?: string | null;
  metadata?: unknown;
};

const createTxMock = (initial?: Partial<BalanceState>) => {
  let sequence = 1;
  const balance: BalanceState = {
    userId: 'user-1',
    availableUsdc: '0.000000',
    lockedUsdc: '0.000000',
    lifetimeEarnedUsdc: '0.000000',
    lifetimeWithdrawnUsdc: '0.000000',
    ...initial,
  };
  const ledgerEntries: LedgerState[] = [];

  const tx = {
    userBalance: {
      upsert: async () => balance,
      findUniqueOrThrow: async () => balance,
      update: async ({ data }: { data: Partial<BalanceState> }) => {
        Object.assign(balance, data);
        return balance;
      },
    },
    ledgerEntry: {
      create: async ({ data }: { data: Omit<LedgerState, 'id'> }) => {
        const ledger = { id: `ledger-${sequence++}`, ...data };
        ledgerEntries.push(ledger);
        return ledger;
      },
      update: async ({ where, data }: { where: { id: string }; data: Partial<LedgerState> }) => {
        const entry = ledgerEntries.find((item) => item.id === where.id);
        if (!entry) {
          throw new Error('Ledger entry not found');
        }
        Object.assign(entry, data);
        return entry;
      },
    },
  };

  return { tx, balance, ledgerEntries };
};

describe('money helpers', () => {
  it('rounds and converts decimal-like values', () => {
    expect(roundMoney(1.23456789)).toBe(1.234568);
    expect(asMoneyString(5)).toBe('5.000000');
    expect(decimalToNumber('7.500000')).toBe(7.5);
    expect(decimalToNumber({ toNumber: () => 9.25 })).toBe(9.25);
  });
});

describe('subscription helpers', () => {
  it('evaluates tier ordering and pricing', () => {
    expect(tierAtLeast('PRO', 'STARTER')).toBe(true);
    expect(tierAtLeast('FREE', 'PRO')).toBe(false);
    expect(tierPrice('ELITE')).toBe(25);
    expect(tierBenefits('STARTER').multiplier).toBe(0.1);
  });
});

describe('balance ledger flows', () => {
  it('credits user balance and lifetime earnings', async () => {
    const { tx, balance, ledgerEntries } = createTxMock();

    await creditUserBalance(tx as never, {
      userId: 'user-1',
      amount: 12.5,
      type: LedgerEntryType.QUEST_REWARD,
      referenceType: 'quest_completion',
      referenceId: 'completion-1',
    });

    expect(balance.availableUsdc).toBe('12.500000');
    expect(balance.lifetimeEarnedUsdc).toBe('12.500000');
    expect(ledgerEntries).toHaveLength(1);
    expect(ledgerEntries[0]?.status).toBe(LedgerEntryStatus.AVAILABLE);
  });

  it('locks, settles, and refunds withdrawals correctly', async () => {
    const { tx, balance, ledgerEntries } = createTxMock({
      availableUsdc: '20.000000',
      lifetimeEarnedUsdc: '20.000000',
    });

    const lockLedger = await lockWithdrawalAmount(tx as never, {
      userId: 'user-1',
      amount: 8,
      destinationAddress: '0xabc123',
    });

    expect(balance.availableUsdc).toBe('12.000000');
    expect(balance.lockedUsdc).toBe('8.000000');
    expect(lockLedger.status).toBe(LedgerEntryStatus.LOCKED);

    await refundWithdrawal(tx as never, {
      userId: 'user-1',
      amount: 8,
      ledgerEntryId: lockLedger.id,
      reason: 'manual-review-rejected',
    });

    expect(balance.availableUsdc).toBe('20.000000');
    expect(balance.lockedUsdc).toBe('0.000000');
    expect(ledgerEntries[0]?.status).toBe(LedgerEntryStatus.REVERSED);
    expect(ledgerEntries[1]?.type).toBe(LedgerEntryType.WITHDRAWAL_REFUND);

    const settled = createTxMock({
      availableUsdc: '12.000000',
      lockedUsdc: '8.000000',
      lifetimeEarnedUsdc: '20.000000',
    });

    settled.ledgerEntries.push({
      id: 'ledger-settle',
      userId: 'user-1',
      type: LedgerEntryType.WITHDRAWAL_LOCK,
      status: LedgerEntryStatus.LOCKED,
      amountUsdc: '-8.000000',
      referenceType: 'withdrawal',
      referenceId: undefined,
    });

    await completeWithdrawal(settled.tx as never, {
      userId: 'user-1',
      amount: 8,
      ledgerEntryId: 'ledger-settle',
    });

    expect(settled.balance.lockedUsdc).toBe('0.000000');
    expect(settled.balance.lifetimeWithdrawnUsdc).toBe('8.000000');
    expect(settled.ledgerEntries[0]?.status).toBe(LedgerEntryStatus.SETTLED);
  });
});
