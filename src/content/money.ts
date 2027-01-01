/** Whole birr with a comma, such as 2,400. Prices are never negative or fractional. */
export function formatBirr(amount: number): string {
  if (!Number.isInteger(amount) || amount < 0) throw new Error(`Not a whole amount of birr: ${amount}`)
  return String(amount).replace(/\B(?=(\d{3})+$)/g, ',')
}
