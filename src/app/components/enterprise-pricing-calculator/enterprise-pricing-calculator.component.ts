import { Component, Input, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subject, takeUntil } from 'rxjs';
import { EnterprisePricingData, TestingInputData, TestingAssumptions, PricingBreakdown, PricingRates } from '../../types/generative-ui.types';

@Component({
  selector: 'app-enterprise-pricing-calculator',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="pricing-calculator">
      <div class="calculator-header">
        <h3 class="calculator-title">Enterprise Testing Cost Calculator</h3>
        <p class="calculator-subtitle">Calculate costs based on test cases, runs, and team size</p>
      </div>

      <div class="calculator-body">
        <!-- Input Fields Section -->
        <div class="inputs-section">
          <h4 class="section-title">Testing Parameters</h4>
          
          <!-- Number of Test Cases -->
          <div class="input-group">
            <label class="input-label">
              <span class="label-text">Number of Test Cases</span>
              <span class="label-info">Total test cases in your suite</span>
            </label>
            <div class="input-controls">
              <input 
                type="number" 
                [(ngModel)]="testingInputs.numberOfTestCases"
                (ngModelChange)="onInputChange()"
                [min]="0"
                class="number-input"
                placeholder="0"
              />
              <input 
                type="range" 
                [(ngModel)]="testingInputs.numberOfTestCases"
                (ngModelChange)="onInputChange()"
                [min]="0" 
                [max]="1000" 
                [step]="10"
                class="range-slider"
              />
            </div>
          </div>

          <!-- Test Runs Per Month -->
          <div class="input-group">
            <label class="input-label">
              <span class="label-text">Test Runs Per Month</span>
              <span class="label-info">How many times you run your test suite monthly</span>
            </label>
            <div class="input-controls">
              <input 
                type="number" 
                [(ngModel)]="testingInputs.testRunsPerMonth"
                (ngModelChange)="onInputChange()"
                [min]="0"
                class="number-input"
                placeholder="0"
              />
              <input 
                type="range" 
                [(ngModel)]="testingInputs.testRunsPerMonth"
                (ngModelChange)="onInputChange()"
                [min]="0" 
                [max]="500" 
                [step]="5"
                class="range-slider"
              />
            </div>
          </div>

          <!-- Number of Engineers -->
          <div class="input-group">
            <label class="input-label">
              <span class="label-text">Number of Engineers</span>
              <span class="label-info">Team members working with the testing framework</span>
            </label>
            <div class="input-controls">
              <input 
                type="number" 
                [(ngModel)]="testingInputs.numberOfEngineers"
                (ngModelChange)="onInputChange()"
                [min]="0"
                class="number-input"
                placeholder="0"
              />
              <input 
                type="range" 
                [(ngModel)]="testingInputs.numberOfEngineers"
                (ngModelChange)="onInputChange()"
                [min]="0" 
                [max]="50" 
                [step]="1"
                class="range-slider"
              />
            </div>
          </div>
        </div>

        <!-- Assumptions Section -->
        <div class="assumptions-section">
          <h4 class="section-title">Calculation Assumptions</h4>
          <div class="assumptions-grid">
            <div class="assumption-item">
              <span class="assumption-label">Actions per Test:</span>
              <span class="assumption-value">{{ assumptions.actionsPerTest }}</span>
            </div>
            <div class="assumption-item">
              <span class="assumption-label">AI Actions Rate:</span>
              <span class="assumption-value">{{ (assumptions.aiActionsPercentage * 100).toFixed(1) }}%</span>
            </div>
            <div class="assumption-item">
              <span class="assumption-label">AI Extraction Rate:</span>
              <span class="assumption-value">{{ (assumptions.aiExtractionRate * 100).toFixed(2) }}%</span>
            </div>
            <div class="assumption-item">
              <span class="assumption-label">Cached Playwright:</span>
              <span class="assumption-value">{{ (100 - (assumptions.aiActionsPercentage * 100) - (assumptions.aiExtractionRate * 100)).toFixed(1) }}%</span>
            </div>
          </div>
        </div>

        <!-- Calculated Actions Section -->
        <div class="calculated-section">
          <h4 class="section-title">Monthly Action Breakdown</h4>
          <div class="calculated-grid">
            <div class="calculated-item">
              <span class="calculated-label">Total Actions:</span>
              <span class="calculated-value">{{ calculatedActions.totalActions.toLocaleString() }}</span>
            </div>
            <div class="calculated-item">
              <span class="calculated-label">Cached Playwright:</span>
              <span class="calculated-value">{{ calculatedActions.cachedPlaywrightActions.toLocaleString() }}</span>
            </div>
            <div class="calculated-item">
              <span class="calculated-label">AI Browsing + Assertions:</span>
              <span class="calculated-value">{{ calculatedActions.aiActions.toLocaleString() }}</span>
            </div>
            <div class="calculated-item">
              <span class="calculated-label">AI Extractions:</span>
              <span class="calculated-value">{{ calculatedActions.aiExtractions.toLocaleString() }}</span>
            </div>
          </div>
        </div>

        <!-- Cost Breakdown Section -->
        <div class="breakdown-section">
          <h4 class="section-title">Cost Breakdown</h4>
          
          <div class="breakdown-items">
            <div class="breakdown-item">
              <div class="breakdown-label">
                <span class="item-name">Cached Playwright Actions</span>
                <span class="item-count">{{ calculatedActions.cachedPlaywrightActions.toLocaleString() }} × \${{ formatRate(pricingRates.cachedPlaywright) }}</span>
              </div>
              <div class="breakdown-cost">{{ formatCurrency(breakdown.cachedPlaywrightCost) }}</div>
            </div>

            <div class="breakdown-item">
              <div class="breakdown-label">
                <span class="item-name">AI Browsing + Assertions</span>
                <span class="item-count">{{ calculatedActions.aiActions.toLocaleString() }} × \${{ formatRate(pricingRates.aiBrowsing) }}</span>
              </div>
              <div class="breakdown-cost">{{ formatCurrency(breakdown.aiBrowsingCost) }}</div>
            </div>

            <div class="breakdown-item">
              <div class="breakdown-label">
                <span class="item-name">AI Extractions</span>
                <span class="item-count">{{ calculatedActions.aiExtractions.toLocaleString() }} × \${{ formatRate(pricingRates.aiExtractions) }}</span>
              </div>
              <div class="breakdown-cost">{{ formatCurrency(breakdown.aiExtractionsCost) }}</div>
            </div>
          </div>

          <div class="total-section">
            <div class="total-line">
              <span class="total-label">Total Monthly Cost</span>
              <span class="total-amount">{{ formatCurrency(breakdown.totalCost) }}</span>
            </div>
            <div class="per-engineer-line">
              <span class="per-engineer-label">Cost per Engineer</span>
              <span class="per-engineer-amount">{{ formatCurrency(getCostPerEngineer()) }}</span>
            </div>
          </div>
        </div>

        <!-- Quick Presets -->
        <div class="presets-section">
          <h4 class="section-title">Quick Presets</h4>
          <div class="preset-buttons">
            <button (click)="applyPreset('small')" class="preset-btn">Small Team</button>
            <button (click)="applyPreset('medium')" class="preset-btn">Medium Team</button>
            <button (click)="applyPreset('large')" class="preset-btn">Large Team</button>
            <button (click)="applyPreset('enterprise')" class="preset-btn">Enterprise</button>
            <button (click)="clearAll()" class="preset-btn clear-btn">Clear All</button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .pricing-calculator {
      background: white;
      border-radius: 12px;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
      overflow: hidden;
      margin: 1rem 0;
      max-width: 800px;
    }

    .calculator-header {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 1.5rem;
      text-align: center;
    }

    .calculator-title {
      margin: 0 0 0.5rem 0;
      font-size: 1.5rem;
      font-weight: 600;
    }

    .calculator-subtitle {
      margin: 0;
      opacity: 0.9;
      font-size: 0.95rem;
    }

    .calculator-body {
      padding: 1.5rem;
    }

    .section-title {
      margin: 0 0 1rem 0;
      font-size: 1.1rem;
      font-weight: 600;
      color: #374151;
      border-bottom: 2px solid #e5e7eb;
      padding-bottom: 0.5rem;
    }

    .inputs-section {
      margin-bottom: 2rem;
    }

    .input-group {
      margin-bottom: 1.5rem;
      padding: 1rem;
      background: #f9fafb;
      border-radius: 8px;
      border: 1px solid #e5e7eb;
    }

    .input-label {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 0.75rem;
      font-weight: 500;
      color: #374151;
    }

    .label-text {
      font-size: 1rem;
    }

    .assumptions-section {
      margin-bottom: 2rem;
    }

    .assumptions-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 1rem;
      background: #f0f9ff;
      border-radius: 8px;
      padding: 1rem;
      border: 1px solid #0ea5e9;
    }

    .assumption-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 0.5rem;
      background: white;
      border-radius: 4px;
      border: 1px solid #e0f2fe;
    }

    .assumption-label {
      font-weight: 500;
      color: #0c4a6e;
      font-size: 0.875rem;
    }

    .assumption-value {
      font-weight: 600;
      color: #0ea5e9;
      font-size: 0.875rem;
    }

    .calculated-section {
      margin-bottom: 2rem;
    }

    .calculated-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 1rem;
      background: #f0fdf4;
      border-radius: 8px;
      padding: 1rem;
      border: 1px solid #22c55e;
    }

    .calculated-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 0.5rem;
      background: white;
      border-radius: 4px;
      border: 1px solid #dcfce7;
    }

    .calculated-label {
      font-weight: 500;
      color: #14532d;
      font-size: 0.875rem;
    }

    .calculated-value {
      font-weight: 600;
      color: #22c55e;
      font-size: 0.875rem;
    }

    .per-engineer-line {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-top: 0.5rem;
      padding-top: 0.5rem;
      border-top: 1px solid #e5e7eb;
    }

    .per-engineer-label {
      font-size: 1rem;
      font-weight: 500;
      color: #6b7280;
    }

    .per-engineer-amount {
      font-size: 1.1rem;
      font-weight: 600;
      color: #059669;
    }

    .label-info {
      font-size: 0.75rem;
      color: #6b7280;
      background: #f3f4f6;
      padding: 0.25rem 0.5rem;
      border-radius: 4px;
    }

    .input-controls {
      display: flex;
      gap: 1rem;
      align-items: center;
    }

    .number-input {
      flex: 0 0 120px;
      padding: 0.75rem;
      border: 2px solid #d1d5db;
      border-radius: 6px;
      font-size: 1rem;
      text-align: center;
      font-weight: 600;
      transition: border-color 0.2s ease;
    }

    .number-input:focus {
      outline: none;
      border-color: #667eea;
      box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
    }

    .range-slider {
      flex: 1;
      height: 6px;
      background: #e5e7eb;
      border-radius: 3px;
      outline: none;
      -webkit-appearance: none;
    }

    .range-slider::-webkit-slider-thumb {
      -webkit-appearance: none;
      width: 20px;
      height: 20px;
      background: #667eea;
      border-radius: 50%;
      cursor: pointer;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
    }

    .range-slider::-moz-range-thumb {
      width: 20px;
      height: 20px;
      background: #667eea;
      border-radius: 50%;
      cursor: pointer;
      border: none;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
    }

    .breakdown-section {
      margin-bottom: 2rem;
    }

    .breakdown-items {
      background: #f9fafb;
      border-radius: 8px;
      padding: 1rem;
      border: 1px solid #e5e7eb;
    }

    .breakdown-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 0.75rem 0;
      border-bottom: 1px solid #e5e7eb;
    }

    .breakdown-item:last-child {
      border-bottom: none;
    }

    .breakdown-label {
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
    }

    .item-name {
      font-weight: 500;
      color: #374151;
    }

    .item-count {
      font-size: 0.875rem;
      color: #6b7280;
    }

    .breakdown-cost {
      font-weight: 600;
      font-size: 1.1rem;
      color: #059669;
    }

    .total-section {
      margin-top: 1rem;
      padding-top: 1rem;
      border-top: 2px solid #667eea;
    }

    .total-line {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .total-label {
      font-size: 1.2rem;
      font-weight: 600;
      color: #374151;
    }

    .total-amount {
      font-size: 1.5rem;
      font-weight: 700;
      color: #667eea;
    }

    .presets-section {
      margin-bottom: 1rem;
    }

    .preset-buttons {
      display: flex;
      gap: 0.5rem;
      flex-wrap: wrap;
    }

    .preset-btn {
      padding: 0.5rem 1rem;
      background: #f3f4f6;
      border: 1px solid #d1d5db;
      border-radius: 6px;
      cursor: pointer;
      font-size: 0.875rem;
      font-weight: 500;
      color: #374151;
      transition: all 0.2s ease;
    }

    .preset-btn:hover {
      background: #e5e7eb;
      border-color: #9ca3af;
    }

    .clear-btn {
      background: #fee2e2;
      border-color: #fca5a5;
      color: #dc2626;
    }

    .clear-btn:hover {
      background: #fecaca;
      border-color: #f87171;
    }

    /* Responsive Design */
    @media (max-width: 768px) {
      .calculator-body {
        padding: 1rem;
      }

      .input-controls {
        flex-direction: column;
        gap: 0.75rem;
      }

      .number-input {
        flex: none;
        width: 100%;
      }

      .breakdown-item {
        flex-direction: column;
        align-items: flex-start;
        gap: 0.5rem;
      }

      .breakdown-cost {
        align-self: flex-end;
      }

      .total-line {
        flex-direction: column;
        gap: 0.5rem;
        text-align: center;
      }

      .preset-buttons {
        justify-content: center;
      }
    }
  `]
})
export class EnterprisePricingCalculatorComponent implements OnInit, OnDestroy {
  @Input() data: any = {};

  private destroy$ = new Subject<void>();

  pricingRates: PricingRates = {
    cachedPlaywright: 0.0005,
    aiBrowsing: 0.01,
    aiAssertions: 0.01,
    aiExtractions: 0.02
  };

  testingInputs: TestingInputData = {
    numberOfTestCases: 0,
    testRunsPerMonth: 0,
    numberOfEngineers: 0
  };

  assumptions: TestingAssumptions = {
    actionsPerTest: 50,
    aiActionsPercentage: 0.10, // 10% of actions are AI actions (browsing + assertions)
    aiExtractionRate: 0.0005 // 0.05% of actions are AI extractions
  };

  calculatedActions = {
    totalActions: 0,
    cachedPlaywrightActions: 0,
    aiActions: 0,
    aiExtractions: 0
  };

  breakdown: PricingBreakdown = {
    cachedPlaywrightCost: 0,
    aiBrowsingCost: 0,
    aiAssertionsCost: 0,
    aiExtractionsCost: 0,
    totalCost: 0
  };

  ngOnInit() {
    // Initialize with any provided data
    if (this.data.initialValues) {
      this.testingInputs = { ...this.testingInputs, ...this.data.initialValues };
    }
    this.calculateActions();
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  onInputChange() {
    // Validate inputs (ensure non-negative)
    this.testingInputs.numberOfTestCases = Math.max(0, this.testingInputs.numberOfTestCases || 0);
    this.testingInputs.testRunsPerMonth = Math.max(0, this.testingInputs.testRunsPerMonth || 0);
    this.testingInputs.numberOfEngineers = Math.max(0, this.testingInputs.numberOfEngineers || 0);

    this.calculateActions();
  }

  private calculateActions() {
    // Calculate total actions per month
    this.calculatedActions.totalActions = 
      this.testingInputs.numberOfTestCases * 
      this.testingInputs.testRunsPerMonth * 
      this.assumptions.actionsPerTest;

    // Calculate AI extractions (0.05% of total actions)
    this.calculatedActions.aiExtractions = Math.round(
      this.calculatedActions.totalActions * this.assumptions.aiExtractionRate
    );

    // Calculate AI actions (10% of total actions, includes browsing + assertions)
    this.calculatedActions.aiActions = Math.round(
      this.calculatedActions.totalActions * this.assumptions.aiActionsPercentage
    );

    // Calculate cached Playwright actions (remaining actions)
    this.calculatedActions.cachedPlaywrightActions = 
      this.calculatedActions.totalActions - 
      this.calculatedActions.aiActions - 
      this.calculatedActions.aiExtractions;

    this.calculateCosts();
  }

  private calculateCosts() {
    // Calculate individual costs
    this.breakdown.cachedPlaywrightCost = this.calculatedActions.cachedPlaywrightActions * this.pricingRates.cachedPlaywright;
    this.breakdown.aiBrowsingCost = this.calculatedActions.aiActions * this.pricingRates.aiBrowsing;
    this.breakdown.aiAssertionsCost = 0; // Combined with AI browsing cost
    this.breakdown.aiExtractionsCost = this.calculatedActions.aiExtractions * this.pricingRates.aiExtractions;

    // Calculate total cost
    this.breakdown.totalCost = 
      this.breakdown.cachedPlaywrightCost +
      this.breakdown.aiBrowsingCost +
      this.breakdown.aiExtractionsCost;
  }

  getCostPerEngineer(): number {
    if (this.testingInputs.numberOfEngineers === 0) {
      return 0;
    }
    return this.breakdown.totalCost / this.testingInputs.numberOfEngineers;
  }

  applyPreset(presetType: string) {
    switch (presetType) {
      case 'small':
        this.testingInputs = {
          numberOfTestCases: 50,
          testRunsPerMonth: 20,
          numberOfEngineers: 2
        };
        break;
      case 'medium':
        this.testingInputs = {
          numberOfTestCases: 200,
          testRunsPerMonth: 50,
          numberOfEngineers: 5
        };
        break;
      case 'large':
        this.testingInputs = {
          numberOfTestCases: 500,
          testRunsPerMonth: 100,
          numberOfEngineers: 10
        };
        break;
      case 'enterprise':
        this.testingInputs = {
          numberOfTestCases: 1000,
          testRunsPerMonth: 200,
          numberOfEngineers: 20
        };
        break;
    }
    this.calculateActions();
  }

  clearAll() {
    this.testingInputs = {
      numberOfTestCases: 0,
      testRunsPerMonth: 0,
      numberOfEngineers: 0
    };
    this.calculateActions();
  }

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(amount);
  }

  formatRate(rate: number): string {
    return rate.toFixed(4);
  }
}