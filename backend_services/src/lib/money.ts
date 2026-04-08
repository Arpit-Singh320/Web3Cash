export const roundMoney = (value: number): number => Number(value.toFixed(6));

export const asMoneyString = (value: number): string => roundMoney(value).toFixed(6);

export const decimalToNumber = (value: unknown): number => {
  if (value == null) {
    return 0;
  }

  if (typeof value === 'number') {
    return value;
  }

  if (typeof value === 'string') {
    return Number(value);
  }

  if (typeof value === 'object' && 'toNumber' in (value as Record<string, unknown>)) {
    return Number((value as { toNumber: () => number }).toNumber());
  }

  return Number(value);
};
