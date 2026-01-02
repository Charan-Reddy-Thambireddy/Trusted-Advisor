import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { 
  UserData, 
  CostAnalysis, 
  CostSummary, 
  CostBreakdown,
  CostProjection,
  OptimizationSuggestion,
  ComparisonAnalysis,
  CostCalculation,
  CostCategory,
  TimelineCost,
  ScenarioCost,
  VariableCost,
  FixedCost,
  Discount,
  CompanySize,
  OptimizationCategory,
  EffortLevel,
  TrendDirection,
  TimePeriod
} from '../types/generative-ui.types';

@Injectable({
  providedIn: 'root'
})
export class CostAnalysisEngineService {

  constructor() {}

  calculateCosts(userData: UserData): Observable<CostAnalysis> {
    try {
      const baseCosts = this.calculateBaseCosts(userData);
      const summary = this.generateSummary(baseCosts);
      const breakdown = this.generateBreakdown(baseCosts, userData);
      const projections = this.generateProjections(baseCosts, userData);
      const optimizations = this.identifyOptimizations(baseCosts, userData);
      const comparisons = this.generateComparisons(baseCosts, userData);

      const analysis: CostAnalysis = {
        summary,
        breakdown,
        projections,
        optimizations,
        comparisons
      };

      return of(analysis);
    } catch (error) {
      console.error('Cost calculation error:', error);
      return this.handleCalculationError(error, userData);
    }
  }

  private calculateBaseCosts(userData: UserData): CostCalculation {
    const businessInfo = userData.businessInfo;
    const usagePatterns = userData.usagePatterns;
    
    let baseCost = 0;
    const variableCosts: VariableCost[] = [];
    const fixedCosts: FixedCost[] = [];
    const discounts: Discount[] = [];

    // Calculate base cost based on company size
    switch (businessInfo.companySize) {
      case CompanySize.STARTUP:
        baseCost = 500;
        break;
      case CompanySize.SMALL:
        baseCost = 1500;
        break;
      case CompanySize.MEDIUM:
        baseCost = 5000;
        break;
      case CompanySize.LARGE:
        baseCost = 15000;
        break;
      case CompanySize.ENTERPRISE:
        baseCost = 50000;
        break;
    }

    // Variable costs based on usage
    const volumeCost = Math.ceil(usagePatterns.monthlyVolume / 1000) * 10;
    variableCosts.push({
      name: 'Usage Volume',
      unitCost: 0.01,
      units: usagePatterns.monthlyVolume,
      totalCost: volumeCost
    });

    // Fixed costs
    fixedCosts.push({
      name: 'Platform License',
      amount: baseCost,
      frequency: 'monthly'
    });

    // Features cost
    const featureCost = userData.requirements.features.length * 200;
    fixedCosts.push({
      name: 'Feature Package',
      amount: featureCost,
      frequency: 'monthly'
    });

    // Volume discounts
    if (usagePatterns.monthlyVolume > 100000) {
      discounts.push({
        name: 'High Volume Discount',
        type: 'percentage',
        value: 15,
        appliedAmount: (baseCost + volumeCost) * 0.15
      });
    }

    const totalFixedCost = fixedCosts.reduce((sum, cost) => {
      const monthlyCost = cost.frequency === 'yearly' ? cost.amount / 12 : cost.amount;
      return sum + monthlyCost;
    }, 0);

    const totalVariableCost = variableCosts.reduce((sum, cost) => sum + cost.totalCost, 0);
    const totalDiscountAmount = discounts.reduce((sum, discount) => sum + discount.appliedAmount, 0);
    
    const totalCost = totalFixedCost + totalVariableCost - totalDiscountAmount;

    return {
      baseCost,
      variableCosts,
      fixedCosts,
      discounts,
      totalCost
    };
  }

  private generateSummary(analysis: CostCalculation): CostSummary {
    return {
      totalCost: analysis.totalCost,
      currency: 'USD',
      period: TimePeriod.MONTHLY,
      trend: TrendDirection.STABLE,
      mainDrivers: ['Platform License', 'Usage Volume', 'Feature Package'],
      confidence: 0.85
    };
  }

  private generateBreakdown(analysis: CostCalculation, userData: UserData): CostBreakdown {
    const categories: CostCategory[] = [
      {
        name: 'Platform Costs',
        amount: analysis.baseCost,
        percentage: (analysis.baseCost / analysis.totalCost) * 100,
        description: 'Core platform licensing and infrastructure costs',
        subcategories: [
          { name: 'Base License', amount: analysis.baseCost * 0.7, description: 'Core platform access' },
          { name: 'Support', amount: analysis.baseCost * 0.3, description: 'Technical support included' }
        ]
      }
    ];

    const timeline: TimelineCost[] = [
      { period: 'Month 1', amount: analysis.totalCost, breakdown: { setup: analysis.totalCost * 0.2, recurring: analysis.totalCost * 0.8 } },
      { period: 'Month 2', amount: analysis.totalCost * 0.9, breakdown: { recurring: analysis.totalCost * 0.9 } },
      { period: 'Month 3', amount: analysis.totalCost, breakdown: { recurring: analysis.totalCost } }
    ];

    const scenarios: ScenarioCost[] = [
      { name: 'Current Plan', description: 'Based on your requirements', totalCost: analysis.totalCost, savings: 0 },
      { name: 'Optimized Plan', description: 'With recommended optimizations', totalCost: analysis.totalCost * 0.85, savings: analysis.totalCost * 0.15 }
    ];

    return { categories, timeline, scenarios };
  }

  private generateProjections(analysis: CostCalculation, userData: UserData): CostProjection[] {
    return [
      { 
        period: '3 months', 
        projectedCost: analysis.totalCost * 1.1, 
        confidence: 0.9, 
        factors: ['Usage growth', 'Feature adoption'],
        timeframe: 3,
        assumptions: ['Current growth rate continues']
      },
      { 
        period: '6 months', 
        projectedCost: analysis.totalCost * 1.2, 
        confidence: 0.8, 
        factors: ['Market expansion'],
        timeframe: 6,
        assumptions: ['Market conditions remain stable']
      }
    ];
  }

  private identifyOptimizations(analysis: CostCalculation, userData: UserData): OptimizationSuggestion[] {
    const optimizations: OptimizationSuggestion[] = [];

    if (userData.usagePatterns.monthlyVolume > 50000) {
      optimizations.push({
        id: 'usage-opt-1',
        title: 'Optimize Peak Usage',
        description: 'Distribute usage more evenly throughout the day to reduce peak capacity costs.',
        potentialSavings: analysis.totalCost * 0.15,
        implementationEffort: EffortLevel.MEDIUM,
        category: OptimizationCategory.USAGE_OPTIMIZATION,
        applicableScenarios: ['high-volume']
      });
    }

    return optimizations;
  }

  private generateComparisons(analysis: CostCalculation, userData: UserData): ComparisonAnalysis[] {
    return [
      {
        scenario: 'In-house Development',
        currentCost: analysis.totalCost,
        alternativeCost: analysis.totalCost * 2.5,
        savings: analysis.totalCost * 1.5,
        tradeoffs: ['Higher upfront cost', 'Full control', 'Longer time to market']
      }
    ];
  }

  private handleCalculationError(error: any, userData: UserData): Observable<CostAnalysis> {
    const fallbackAnalysis: CostAnalysis = {
      summary: {
        totalCost: 0,
        currency: 'USD',
        period: TimePeriod.MONTHLY,
        trend: TrendDirection.STABLE,
        mainDrivers: ['Error in calculation'],
        confidence: 0
      },
      breakdown: {
        categories: [],
        timeline: [],
        scenarios: []
      },
      projections: [],
      optimizations: [{
        id: 'error-recovery',
        title: 'Calculation Error',
        description: error.message || 'Unable to calculate costs with provided data.',
        potentialSavings: 0,
        implementationEffort: EffortLevel.LOW,
        category: OptimizationCategory.ALTERNATIVE_SOLUTION,
        applicableScenarios: ['error-recovery']
      }],
      comparisons: []
    };

    return of(fallbackAnalysis);
  }

  formatCostForDisplay(amount: number, currency: string = 'USD'): string {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency
    }).format(amount);
  }
}