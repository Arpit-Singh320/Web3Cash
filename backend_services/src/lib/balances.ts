import { LedgerEntryStatus, LedgerEntryType, Prisma, PrismaClient } from '@prisma/client';
import { asMoneyString, decimalToNumber, roundMoney } from './money';

export const ensureUserBalance = async (tx: Prisma.TransactionClient, userId: string) => {
  return tx.userBalance.upsert({
    where: { userId },
    update: {},
    create: { userId },
  });
};

export const creditUserBalance = async (
  tx: Prisma.TransactionClient,
  params: {
    userId: string;
    amount: number;
    type: LedgerEntryType;
    referenceType: string;
    referenceId: string;
    metadata?: Prisma.InputJsonValue;
    countTowardsLifetime?: boolean;
  },
) => {
  const amount = roundMoney(params.amount);
  await ensureUserBalance(tx, params.userId);

  await tx.ledgerEntry.create({
    data: {
      userId: params.userId,
      type: params.type,
      status: LedgerEntryStatus.AVAILABLE,
      amountUsdc: asMoneyString(amount),
      referenceType: params.referenceType,
      referenceId: params.referenceId,
      metadata: params.metadata,
    },
  });

  const balance = await tx.userBalance.findUniqueOrThrow({ where: { userId: params.userId } });
  const availableUsdc = roundMoney(decimalToNumber(balance.availableUsdc) + amount);
  const lifetimeEarnedUsdc = params.countTowardsLifetime === false
    ? decimalToNumber(balance.lifetimeEarnedUsdc)
    : roundMoney(decimalToNumber(balance.lifetimeEarnedUsdc) + amount);

  return tx.userBalance.update({
    where: { userId: params.userId },
    data: {
      availableUsdc: asMoneyString(availableUsdc),
      lifetimeEarnedUsdc: asMoneyString(lifetimeEarnedUsdc),
    },
  });
};

export const lockWithdrawalAmount = async (
  tx: Prisma.TransactionClient,
  params: {
    userId: string;
    amount: number;
    destinationAddress: string;
  },
) => {
  const amount = roundMoney(params.amount);
  const balance = await ensureUserBalance(tx, params.userId);
  const availableUsdc = decimalToNumber(balance.availableUsdc);

  if (availableUsdc < amount) {
    throw new Error('Insufficient balance');
  }

  const ledger = await tx.ledgerEntry.create({
    data: {
      userId: params.userId,
      type: LedgerEntryType.WITHDRAWAL_LOCK,
      status: LedgerEntryStatus.LOCKED,
      amountUsdc: asMoneyString(-amount),
      metadata: { destinationAddress: params.destinationAddress },
      referenceType: 'withdrawal',
    },
  });

  await tx.userBalance.update({
    where: { userId: params.userId },
    data: {
      availableUsdc: asMoneyString(availableUsdc - amount),
      lockedUsdc: asMoneyString(decimalToNumber(balance.lockedUsdc) + amount),
    },
  });

  return ledger;
};

export const completeWithdrawal = async (
  tx: Prisma.TransactionClient,
  params: {
    userId: string;
    amount: number;
    ledgerEntryId: string;
  },
) => {
  const amount = roundMoney(params.amount);
  const balance = await tx.userBalance.findUniqueOrThrow({ where: { userId: params.userId } });

  await tx.ledgerEntry.update({
    where: { id: params.ledgerEntryId },
    data: {
      status: LedgerEntryStatus.SETTLED,
      referenceType: 'withdrawal',
      referenceId: params.ledgerEntryId,
    },
  });

  return tx.userBalance.update({
    where: { userId: params.userId },
    data: {
      lockedUsdc: asMoneyString(decimalToNumber(balance.lockedUsdc) - amount),
      lifetimeWithdrawnUsdc: asMoneyString(decimalToNumber(balance.lifetimeWithdrawnUsdc) + amount),
    },
  });
};

export const refundWithdrawal = async (
  tx: Prisma.TransactionClient,
  params: {
    userId: string;
    amount: number;
    ledgerEntryId: string;
    reason?: string;
  },
) => {
  const amount = roundMoney(params.amount);
  const balance = await tx.userBalance.findUniqueOrThrow({ where: { userId: params.userId } });

  await tx.ledgerEntry.update({
    where: { id: params.ledgerEntryId },
    data: {
      status: LedgerEntryStatus.REVERSED,
    },
  });

  await tx.ledgerEntry.create({
    data: {
      userId: params.userId,
      type: LedgerEntryType.WITHDRAWAL_REFUND,
      status: LedgerEntryStatus.AVAILABLE,
      amountUsdc: asMoneyString(amount),
      referenceType: 'withdrawal-refund',
      referenceId: params.ledgerEntryId,
      metadata: params.reason ? { reason: params.reason } : undefined,
    },
  });

  return tx.userBalance.update({
    where: { userId: params.userId },
    data: {
      availableUsdc: asMoneyString(decimalToNumber(balance.availableUsdc) + amount),
      lockedUsdc: asMoneyString(decimalToNumber(balance.lockedUsdc) - amount),
    },
  });
};
