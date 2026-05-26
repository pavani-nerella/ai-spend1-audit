export interface AuditInput {
    toolId: string;
    planId: string;
    seats: number;
    monthlySpend: number;
  }
  
  export interface AuditRecommendation {
    toolId: string;
    recommendedAction: string;
    monthlySavings: number;
    reason: string;
  }
  
  // Day 3: కరెన్సీ కన్వర్షన్ రేట్లు (Base: USD)
  export const CURRENCY_RATES: Record<string, number> = {
    USD: 1,
    INR: 83.5, 
    EUR: 0.92  
  };
  
  export const CURRENCY_SYMBOLS: Record<string, string> = {
    USD: '$',
    INR: '₹',
    EUR: '€'
  };
  
  export function evaluateToolSpend(input: AuditInput): AuditRecommendation {
    let recommendedAction = 'Keep Current Plan';
    let monthlySavings = 0;
    let reason = 'మీరు ప్రస్తుతం ఈ ప్లాన్ పై సరైన మొత్తాన్ని చెల్లిస్తున్నారు.';
  
    // Day 4: కొత్త టూల్స్ ఆప్టిమైజేషన్ రూల్స్
    if (input.toolId === 'copilot' && input.planId === 'individual' && input.seats > 1) {
      recommendedAction = 'Switch to Business';
      reason = 'ఎక్కువ సీట్లు ఉన్నప్పుడు ఇండివిడ్యువల్ ప్లాన్ కంటే బిజినెస్ ప్లాన్ వాడటం వల్ల సెక్యూరిటీ ఫీచర్లు మెరుగ్గా ఉంటాయి.';
    } else if (input.toolId === 'chatgpt' && input.monthlySpend > 200) {
      recommendedAction = 'Consolidate Licenses';
      monthlySavings = input.monthlySpend * 0.2; 
      reason = 'ChatGPT పై ఖర్చు ఎక్కువగా ఉంది. టీమ్ ప్లాన్‌కు మారడం ద్వారా నెలకు 20% వరకు డబ్బు ఆదా చేయవచ్చు.';
    } else if (input.toolId === 'claude' && input.monthlySpend > 150) {
      recommendedAction = 'Optimize Seats';
      monthlySavings = 30;
      reason = 'క్లాడ్ (Claude) లైసెన్సులను ఆప్టిమైజ్ చేయడం ద్వారా నెలకు $30 ఆదా చేయవచ్చు.';
    } else if (input.toolId === 'v0' && input.planId === 'premium' && input.seats > 3) {
      recommendedAction = 'Check Team Usage';
      reason = 'v0 లో ఎక్కువ ప్రీమియం సీట్లు ఉన్నాయి. డెవలపర్లు నిజంగా వాడుతున్నారో లేదో ఒకసారి సరిచూసుకోండి.';
    } else if (input.toolId === 'replit' && input.monthlySpend > 120) {
      recommendedAction = 'Downgrade Inactive Seats';
      monthlySavings = 25;
      reason = 'వాడకంలో లేని Replit అకౌంట్లను తగ్గించడం ద్వారా నెలకు $25 ఆదా చేయవచ్చు.';
    } else if (input.toolId === 'midjourney' && input.planId === 'mega') {
      recommendedAction = 'Switch to Pro';
      monthlySavings = 60;
      reason = 'మెగా ప్లాన్ కంటే ప్రో ప్లాన్ చాలా స్టార్టప్ టీమ్స్‌కి సరిపోతుంది, దీనివల్ల నెలకు $60 ఆదా అవుతుంది.';
    }
  
    return {
      toolId: input.toolId,
      recommendedAction,
      monthlySavings,
      reason
    };
  }