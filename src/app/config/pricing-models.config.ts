import { 
  PricingModel, 
  UserData, 
  CostCalculation, 
  CompanySize, 
  EffortLevel,
  VariableCost,
  FixedCost,
  Discount
} from '../types/generative-ui.types';

export const PRICING_MODELS: PricingModel[] = [
  {
    id: 'standard-saas',
    name: 'Standard SaaS Pricing',
    description: 'Volume-based pricing with tiered discounts',
    calculator: (userData: UserData): CostCalculation => {
      return calculateStandardSaasPricing(userData);
    },
    applicabilityRules: [
      { condition: 'always', applies: true }
    ]
  },
  {
    id: 'enterprise',
    name: 'Enterprise Pricing',
    description: 'Custom pricing for large organizations',
    calculator: (userData: UserData): CostCalculation => {
      return calculateEnterprisePricing(userData);
    },
    applicabilityRules: [
      { condition: 'companySize >= large', applies: true }
    ]
  },
  {
    id: 'startup-friendly',
    name: 'Startup Package',
    description: 'Reduced rates and deferred payments for startups',
    calculator: (userData: UserData): CostCalculation => {
      return calculateStartupPricing(userData);
    },
    applicabilityRules: [
      { condition: 'companySize == startup', applies: true }
    ]
  },
  {
    id: 'usage-based',
    name: 'Pay-as-you-Scale',
    description: 'Pure usage-based pricing with no fixed costs',
    calculator: (userData: UserData): CostCalculation => {
      return calculateUsageBasedPricing(userData);
    },
    applicabilityRules: [
      { condition: 'monthlyVolume > 0', applies: true }
    ]
  }
];

function calculateStandardSaasPricing(userData: UserData): CostCalculation {
  const businessInfo = userData.businessInfo;
  const usagePatterns = userData.usagePatterns;
  
  let baseCost = 0;
  const variableCosts: VariableCost[] = [];
  const fixedCosts: FixedCost[] = [];
  const discounts: Discount[] = [];

  // Base cost by company size
  const baseCosts = {
    [CompanySize.STARTUP]: 299,
    [CompanySize.SMALL]: 799,
    [CompanySize.MEDIUM]: 1999,
    [CompanySize.LARGE]: 4999,
    [CompanySize.ENTERPRISE]: 9999
  };

  baseCost = baseCosts[businessInfo.companySize] || 799;

  // Usage-based variable costs
  const usageRate = getUsageRate(businessInfo.companySize);
  const usageCost = Math.ceil(usagePatterns.monthlyVolume / 1000) * usageRate;
  
  variableCosts.push({
    name: 'Usage Volume',
    unitCost: usageRate / 1000,
    units: usagePatterns.monthlyVolume,
    totalCost: usageCost
  });

  // Fixed costs
  fixedCosts.push({
    name: 'Platform License',
    amount: baseCost,
    frequency: 'monthly'
  });

  // Feature costs
  const featureCost = userData.requirements.features.length * 150;
  if (featureCost > 0) {
    fixedCosts.push({
      name: 'Additional Features',
      amount: featureCost,
      frequency: 'monthly'
    });
  }

  // Integration costs
  const integrationCost = userData.requirements.integrations.reduce((total, integration) => {
    const costs = {
      [EffortLevel.LOW]: 99,
      [EffortLevel.MEDIUM]: 299,
      [EffortLevel.HIGH]: 599
    };
    return total + costs[integration.complexity];
  }, 0);

  if (integrationCost > 0) {
    fixedCosts.push({
      name: 'Integrations',
      amount: integrationCost,
      frequency: 'monthly'
    });
  }

  // Volume discounts
  if (usagePatterns.monthlyVolume > 100000) {
    discounts.push({
      name: 'Enterprise Volume Discount',
      type: 'percentage',
      value: 20,
      appliedAmount: (baseCost + usageCost) * 0.20
    });
  } else if (usagePatterns.monthlyVolume > 50000) {
    discounts.push({
      name: 'High Volume Discount',
      type: 'percentage',
      value: 15,
      appliedAmount: (baseCost + usageCost) * 0.15
    });
  } else if (usagePatterns.monthlyVolume > 25000) {
    discounts.push({
      name: 'Volume Discount',
      type: 'percentage',
      value: 10,
      appliedAmount: (baseCost + usageCost) * 0.10
    });
  }

  // Annual payment discount
  if (userData.preferences.timeline && 
      (userData.preferences.timeline.end.getTime() - userData.preferences.timeline.start.getTime()) > 365 * 24 * 60 * 60 * 1000) {
    discounts.push({
      name: 'Annual Payment Discount',
      type: 'percentage',
      value: 15,
      appliedAmount: baseCost * 0.15
    });
  }

  const totalFixedCost = fixedCosts.reduce((sum, cost) => {
    return sum + (cost.frequency === 'yearly' ? cost.amount / 12 : cost.amount);
  }, 0);

  const totalVariableCost = variableCosts.reduce((sum, cost) => sum + cost.totalCost, 0);
  const totalDiscountAmount = discounts.reduce((sum, discount) => sum + discount.appliedAmount, 0);
  
  const totalCost = Math.max(0, totalFixedCost + totalVariableCost - totalDiscountAmount);

  return {
    baseCost,
    variableCosts,
    fixedCosts,
    discounts,
    totalCost
  };
}

function calculateEnterprisePricing(userData: UserData): CostCalculation {
  const standardPricing = calculateStandardSaasPricing(userData);
  
  // Enterprise gets additional services and discounts
  const enterpriseServices: FixedCost[] = [
    { name: 'Dedicated Account Manager', amount: 2000, frequency: 'monthly' },
    { name: 'Priority Support', amount: 1000, frequency: 'monthly' },
    { name: 'Custom Integrations', amount: 3000, frequency: 'monthly' }
  ];

  const enterpriseDiscounts: Discount[] = [
    {
      name: 'Enterprise Negotiated Rate',
      type: 'percentage',
      value: 25,
      appliedAmount: standardPricing.totalCost * 0.25
    }
  ];

  const totalEnterpriseServices = enterpriseServices.reduce((sum, service) => sum + service.amount, 0);
  const totalEnterpriseDiscounts = enterpriseDiscounts.reduce((sum, discount) => sum + discount.appliedAmount, 0);

  return {
    baseCost: standardPricing.baseCost,
    variableCosts: standardPricing.variableCosts,
    fixedCosts: [...standardPricing.fixedCosts, ...enterpriseServices],
    discounts: [...standardPricing.discounts, ...enterpriseDiscounts],
    totalCost: standardPricing.totalCost + totalEnterpriseServices - totalEnterpriseDiscounts
  };
}

function calculateStartupPricing(userData: UserData): CostCalculation {
  const standardPricing = calculateStandardSaasPricing(userData);
  
  // Startup-friendly adjustments
  const startupDiscounts: Discount[] = [
    {
      name: 'Startup Discount',
      type: 'percentage',
      value: 50,
      appliedAmount: standardPricing.totalCost * 0.50
    },
    {
      name: 'First 6 Months Free Setup',
      type: 'fixed',
      value: 500,
      appliedAmount: 500
    }
  ];

  // Deferred payment option
  const deferredPayment: FixedCost = {
    name: 'Deferred Payment Plan',
    amount: -standardPricing.totalCost * 0.3, // 30% deferred
    frequency: 'monthly'
  };

  const totalStartupDiscounts = startupDiscounts.reduce((sum, discount) => sum + discount.appliedAmount, 0);

  return {
    baseCost: standardPricing.baseCost,
    variableCosts: standardPricing.variableCosts,
    fixedCosts: [...standardPricing.fixedCosts, deferredPayment],
    discounts: [...standardPricing.discounts, ...startupDiscounts],
    totalCost: Math.max(99, standardPricing.totalCost - totalStartupDiscounts) // Minimum $99/month
  };
}

function calculateUsageBasedPricing(userData: UserData): CostCalculation {
  const usagePatterns = userData.usagePatterns;
  
  // Pure usage-based with no fixed costs
  const usageRate = 0.05; // $0.05 per unit
  const usageCost = usagePatterns.monthlyVolume * usageRate;
  
  const variableCosts: VariableCost[] = [
    {
      name: 'Pay-per-Use',
      unitCost: usageRate,
      units: usagePatterns.monthlyVolume,
      totalCost: usageCost
    }
  ];

  // Feature costs as usage multipliers
  const featureMultiplier = 1 + (userData.requirements.features.length * 0.1);
  const adjustedUsageCost = usageCost * featureMultiplier;

  variableCosts[0].totalCost = adjustedUsageCost;

  // Volume discounts for high usage
  const discounts: Discount[] = [];
  if (usagePatterns.monthlyVolume > 1000000) {
    discounts.push({
      name: 'Ultra High Volume Discount',
      type: 'percentage',
      value: 30,
      appliedAmount: adjustedUsageCost * 0.30
    });
  } else if (usagePatterns.monthlyVolume > 500000) {
    discounts.push({
      name: 'High Volume Discount',
      type: 'percentage',
      value: 20,
      appliedAmount: adjustedUsageCost * 0.20
    });
  }

  const totalDiscountAmount = discounts.reduce((sum, discount) => sum + discount.appliedAmount, 0);
  const totalCost = Math.max(0, adjustedUsageCost - totalDiscountAmount);

  return {
    baseCost: 0,
    variableCosts,
    fixedCosts: [],
    discounts,
    totalCost
  };
}

function getUsageRate(companySize: CompanySize): number {
  const rates = {
    [CompanySize.STARTUP]: 5,
    [CompanySize.SMALL]: 8,
    [CompanySize.MEDIUM]: 12,
    [CompanySize.LARGE]: 15,
    [CompanySize.ENTERPRISE]: 20
  };
  return rates[companySize] || 10;
}

// Pricing model selection logic
export function selectOptimalPricingModel(userData: UserData): PricingModel {
  // Business logic to select the best pricing model
  if (userData.businessInfo.companySize === CompanySize.STARTUP) {
    return PRICING_MODELS.find(model => model.id === 'startup-friendly')!;
  }
  
  if (userData.businessInfo.companySize === CompanySize.ENTERPRISE || 
      userData.businessInfo.companySize === CompanySize.LARGE) {
    return PRICING_MODELS.find(model => model.id === 'enterprise')!;
  }
  
  if (userData.usagePatterns.monthlyVolume > 100000 && 
      userData.requirements.features.length <= 3) {
    return PRICING_MODELS.find(model => model.id === 'usage-based')!;
  }
  
  return PRICING_MODELS.find(model => model.id === 'standard-saas')!;
}

// Industry-specific pricing adjustments
export const INDUSTRY_MULTIPLIERS = {
  'healthcare': 1.3,
  'finance': 1.4,
  'government': 1.2,
  'education': 0.8,
  'nonprofit': 0.7,
  'technology': 1.0,
  'retail': 1.1,
  'manufacturing': 1.1
};

export function applyIndustryAdjustment(cost: number, industry: string): number {
  const normalizedIndustry = industry.toLowerCase();
  const multiplier = INDUSTRY_MULTIPLIERS[normalizedIndustry as keyof typeof INDUSTRY_MULTIPLIERS] || 1.0;
  return cost * multiplier;
}