import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { EnterprisePricingData, PricingBreakdown, PricingRates } from '../types/generative-ui.types';

@Injectable({
  providedIn: 'root'
})
export class PricingCalculatorService {
  private readonly PRICING_RATES: PricingRates = {
    cachedPlaywright: 0.0005,
    aiBrowsing: 0.01,
    aiAssertions: 0.01,
    aiExtractions: 0.02
  };

  private pricingDataSubject = new BehaviorSubject<EnterprisePricingData>({
    cachedPlaywrightActions: 0,
    aiBrowsingActions: 0,
    aiAssertions: 0,
    aiExtractions: 0
  });

  private breakdownSubject = new BehaviorSubject<PricingBreakdown>({
    cachedPlaywrightCost: 0,
    aiBrowsingCost: 0,
    aiAssertionsCost: 0,
    aiExtractionsCost: 0,
    totalCost: 0
  });

  public pricingData$ = this.pricingDataSubject.asObservable();
  public breakdown$ = this.breakdownSubject.asObservable();

  constructor() {}

  updatePricingData(data: Partial<EnterprisePricingData>): void {
    const currentData = this.pricingDataSubject.value;
    const updatedData = { ...currentData, ...data };
    
    // Validate inputs (ensure non-negative)
    Object.keys(updatedData).forEach(key => {
      const value = updatedData[key as keyof EnterprisePricingData];
      updatedData[key as keyof EnterprisePricingData] = Math.max(0, value || 0);
    });

    this.pricingDataSubject.next(updatedData);
    this.calculateBreakdown(updatedData);
  }

  private calculateBreakdown(data: EnterprisePricingData): void {
    const breakdown: PricingBreakdown = {
      cachedPlaywrightCost: data.cachedPlaywrightActions * this.PRICING_RATES.cachedPlaywright,
      aiBrowsingCost: data.aiBrowsingActions * this.PRICING_RATES.aiBrowsing,
      aiAssertionsCost: data.aiAssertions * this.PRICING_RATES.aiAssertions,
      aiExtractionsCost: data.aiExtractions * this.PRICING_RATES.aiExtractions,
      totalCost: 0
    };

    breakdown.totalCost = 
      breakdown.cachedPlaywrightCost +
      breakdown.aiBrowsingCost +
      breakdown.aiAssertionsCost +
      breakdown.aiExtractionsCost;

    this.breakdownSubject.next(breakdown);
  }

  getPricingRates(): PricingRates {
    return { ...this.PRICING_RATES };
  }

  getCurrentPricingData(): EnterprisePricingData {
    return this.pricingDataSubject.value;
  }

  getCurrentBreakdown(): PricingBreakdown {
    return this.breakdownSubject.value;
  }

  applyPreset(presetType: 'small' | 'medium' | 'large' | 'enterprise'): void {
    let presetData: EnterprisePricingData;

    switch (presetType) {
      case 'small':
        presetData = {
          cachedPlaywrightActions: 1000,
          aiBrowsingActions: 100,
          aiAssertions: 200,
          aiExtractions: 50
        };
        break;
      case 'medium':
        presetData = {
          cachedPlaywrightActions: 5000,
          aiBrowsingActions: 500,
          aiAssertions: 1000,
          aiExtractions: 250
        };
        break;
      case 'large':
        presetData = {
          cachedPlaywrightActions: 15000,
          aiBrowsingActions: 1500,
          aiAssertions: 3000,
          aiExtractions: 750
        };
        break;
      case 'enterprise':
        presetData = {
          cachedPlaywrightActions: 50000,
          aiBrowsingActions: 5000,
          aiAssertions: 10000,
          aiExtractions: 2500
        };
        break;
    }

    this.updatePricingData(presetData);
  }

  clearAll(): void {
    this.updatePricingData({
      cachedPlaywrightActions: 0,
      aiBrowsingActions: 0,
      aiAssertions: 0,
      aiExtractions: 0
    });
  }

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(amount);
  }

  calculateEstimatedMonthlyCost(data: EnterprisePricingData): number {
    return (
      (data.cachedPlaywrightActions * this.PRICING_RATES.cachedPlaywright) +
      (data.aiBrowsingActions * this.PRICING_RATES.aiBrowsing) +
      (data.aiAssertions * this.PRICING_RATES.aiAssertions) +
      (data.aiExtractions * this.PRICING_RATES.aiExtractions)
    );
  }

  generateCostReport(data: EnterprisePricingData): string {
    const breakdown = {
      cachedPlaywrightCost: data.cachedPlaywrightActions * this.PRICING_RATES.cachedPlaywright,
      aiBrowsingCost: data.aiBrowsingActions * this.PRICING_RATES.aiBrowsing,
      aiAssertionsCost: data.aiAssertions * this.PRICING_RATES.aiAssertions,
      aiExtractionsCost: data.aiExtractions * this.PRICING_RATES.aiExtractions
    };

    const totalCost = Object.values(breakdown).reduce((sum, cost) => sum + cost, 0);

    return `
Enterprise Usage Cost Report
============================

Cached Playwright Actions: ${data.cachedPlaywrightActions.toLocaleString()} × $${this.PRICING_RATES.cachedPlaywright} = ${this.formatCurrency(breakdown.cachedPlaywrightCost)}
AI Browsing Actions: ${data.aiBrowsingActions.toLocaleString()} × $${this.PRICING_RATES.aiBrowsing} = ${this.formatCurrency(breakdown.aiBrowsingCost)}
AI Assertions: ${data.aiAssertions.toLocaleString()} × $${this.PRICING_RATES.aiAssertions} = ${this.formatCurrency(breakdown.aiAssertionsCost)}
AI Extractions: ${data.aiExtractions.toLocaleString()} × $${this.PRICING_RATES.aiExtractions} = ${this.formatCurrency(breakdown.aiExtractionsCost)}

Total Monthly Cost: ${this.formatCurrency(totalCost)}
Annual Cost Estimate: ${this.formatCurrency(totalCost * 12)}
    `.trim();
  }
}