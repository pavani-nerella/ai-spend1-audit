export interface ToolPlan {
    name: string;
    costPerSeatMonth: number;
    description: string;
  }
  
  export interface ToolPricing {
    id: string;
    name: string;
    plans: Record<string, ToolPlan>;
  }
  
  export const AI_PRICING_DATA: Record<string, ToolPricing> = {
    cursor: {
      id: 'cursor',
      name: 'Cursor',
      plans: {
        hobby: { name: 'Hobby', costPerSeatMonth: 0, description: 'Free tier for individuals' },
        pro: { name: 'Pro', costPerSeatMonth: 20, description: 'Unlimited completions' },
        business: { name: 'Business', costPerSeatMonth: 40, description: 'Admin controls and privacy' },
      },
    },
    copilot: {
      id: 'copilot',
      name: 'GitHub Copilot',
      plans: {
        individual: { name: 'Individual', costPerSeatMonth: 10, description: 'For individual developers' },
        business: { name: 'Business', costPerSeatMonth: 19, description: 'For organization management' },
        enterprise: { name: 'Enterprise', costPerSeatMonth: 39, description: 'Custom models and features' },
      },
    },
  };