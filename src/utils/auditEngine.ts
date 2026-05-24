import { AI_PRICING_DATA } from '../data/pricing';

export interface UserToolInput {
  toolId: string;
  planId: string;
  seats: number;
  monthlySpend: number;
}

export interface AuditRecommendation {
  toolId: string;
  currentSpend: number;
  recommendedAction: string;
  potentialSpend: number;
  monthlySavings: number;
  reason: string;
}

export function evaluateToolSpend(input: UserToolInput): AuditRecommendation {
  const tool = AI_PRICING_DATA[input.toolId];
  const currentPlan = tool?.plans[input.planId];
  
  if (!tool || !currentPlan) {
    return {
      toolId: input.toolId,
      currentSpend: input.monthlySpend,
      recommendedAction: 'Keep as is',
      potentialSpend: input.monthlySpend,
      monthlySavings: 0,
      reason: 'No optimization data available.',
    };
  }

  const expectedCost = currentPlan.costPerSeatMonth * input.seats;
  let recommendedAction = 'Optimal setup';
  let potentialSpend = expectedCost;
  let reason = `మీరు ${input.seats} సీట్లకు గాను ${currentPlan.name} ప్లాన్ పై సరైన మొత్తాన్ని చెల్లిస్తున్నారు.`;

  // Rule 1: If they are paying more than retail cost
  if (input.monthlySpend > expectedCost) {
    recommendedAction = 'Review billing overages';
    reason = `${currentPlan.name} లో ${input.seats} సీట్లకు సాధారణ ఖర్చు $${expectedCost}/mo మాత్రమే. కానీ మీరు $${input.monthlySpend - expectedCost}/mo అదనంగా చెల్లిస్తున్నారు.`;
  }

  return {
    toolId: input.toolId,
    currentSpend: input.monthlySpend,
    recommendedAction,
    potentialSpend,
    monthlySavings: Math.max(0, input.monthlySpend - potentialSpend),
    reason,
  };
}