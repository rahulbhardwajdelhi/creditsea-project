const ANNUAL_RATE = 12;

export function calculateSimpleInterest(
  principal: number,
  tenureDays: number,
  annualRate = ANNUAL_RATE
): { simpleInterest: number; totalRepayment: number } {
  const simpleInterest = (principal * annualRate * tenureDays) / (365 * 100);
  const totalRepayment = principal + simpleInterest;
  return {
    simpleInterest: Math.round(simpleInterest * 100) / 100,
    totalRepayment: Math.round(totalRepayment * 100) / 100,
  };
}
