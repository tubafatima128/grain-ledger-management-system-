// Provisional convention copied from the current GrainLedger SRS:
// Grain Given and Cash Given increase the debit balance.
// Grain Received and Cash Received decrease the debit balance.
// Confirm this convention with the business owner before real accounting use.

export function transactionValue(transaction) {
  if (transaction.type.startsWith("Grain")) {
    return Number(transaction.quantity) * Number(transaction.rate);
  }
  return Number(transaction.amount);
}

export function signedValue(transaction) {
  const value = transactionValue(transaction);
  return ["Grain Given", "Cash Given"].includes(transaction.type) ? value : -value;
}

export function customerBalance(customerId, transactions) {
  return transactions
    .filter(item => item.customerId === customerId)
    .reduce((sum, item) => sum + signedValue(item), 0);
}

export function customerLedger(customerId, transactions) {
  const items = transactions
    .filter(item => item.customerId === customerId)
    .sort((a, b) => a.date.localeCompare(b.date) || a.createdAt - b.createdAt);
  let running = 0;
  return items.map(item => {
    running += signedValue(item);
    return { ...item, value: transactionValue(item), runningBalance: running };
  });
}

export function rateForDate(grain, date) {
  if (!grain) return null;
  const eligible = grain.rates
    .filter(item => item.effectiveDate <= date)
    .sort((a, b) => b.effectiveDate.localeCompare(a.effectiveDate));
  return eligible[0] || null;
}
