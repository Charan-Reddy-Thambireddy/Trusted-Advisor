import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CardData, CostCardData, TrendDirection } from '../../types/generative-ui.types';

@Component({
  selector: 'app-generative-card',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="card" [class.cost-card]="isCostCard()">
      <div class="card-header">
        <h3 class="card-title">{{ data.title }}</h3>
        <div *ngIf="isCostCard()" class="cost-summary">
          <div class="cost-amount">{{ formatCostAmount() }}</div>
          <div class="cost-trend" [class]="getTrendClass()">
            {{ getTrendIcon() }} {{ getCostTrend() }}
          </div>
        </div>
      </div>
      <div class="card-body">
        <div class="card-content" [innerHTML]="formattedContent"></div>
        
        <div *ngIf="hasRecommendations()" class="recommendations">
          <h4>Recommendations:</h4>
          <div *ngFor="let rec of getRecommendations()" class="recommendation-item" [class]="'impact-' + rec.impact">
            <div class="rec-header">
              <span class="rec-title">{{ rec.title }}</span>
              <span class="rec-effort">{{ rec.effort }} effort</span>
            </div>
            <div class="rec-description">{{ rec.description }}</div>
          </div>
        </div>
        
        <div *ngIf="data.actions && data.actions.length > 0" class="card-actions">
          <button 
            *ngFor="let action of data.actions" 
            (click)="action.action()"
            class="action-button"
          >
            {{ action.label }}
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .card {
      margin: 1rem 0;
      background: white;
      border-radius: 8px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
      overflow: hidden;
    }

    .card-header {
      background: #f8f9fa;
      padding: 1rem 1.5rem;
      border-bottom: 1px solid #dee2e6;
    }

    .card-title {
      margin: 0;
      font-size: 1.25rem;
      font-weight: 600;
      color: #495057;
    }

    .card-body {
      padding: 1.5rem;
    }

    .card-content {
      color: #495057;
      line-height: 1.6;
      white-space: pre-line;
    }

    .card-actions {
      margin-top: 1rem;
      display: flex;
      gap: 0.5rem;
      flex-wrap: wrap;
    }

    .action-button {
      padding: 0.5rem 1rem;
      background: #007bff;
      color: white;
      border: none;
      border-radius: 4px;
      cursor: pointer;
      font-size: 0.875rem;
      transition: background-color 0.15s ease-in-out;
    }

    .action-button:hover {
      background: #0056b3;
    }

    .cost-card .card-header {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
    }

    .cost-summary {
      margin-top: 0.5rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .cost-amount {
      font-size: 1.5rem;
      font-weight: 700;
    }

    .cost-trend {
      display: flex;
      align-items: center;
      gap: 0.25rem;
      font-size: 0.875rem;
      padding: 0.25rem 0.5rem;
      border-radius: 12px;
      background: rgba(255, 255, 255, 0.2);
    }

    .trend-up { color: #dc3545; }
    .trend-down { color: #28a745; }
    .trend-stable { color: #6c757d; }

    .recommendations {
      margin-top: 1rem;
      padding-top: 1rem;
      border-top: 1px solid #dee2e6;
    }

    .recommendations h4 {
      margin: 0 0 0.75rem 0;
      font-size: 1rem;
      color: #495057;
    }

    .recommendation-item {
      margin-bottom: 0.75rem;
      padding: 0.75rem;
      border-radius: 6px;
      border-left: 4px solid #dee2e6;
    }

    .recommendation-item.impact-high {
      background: #d1ecf1;
      border-left-color: #17a2b8;
    }

    .recommendation-item.impact-medium {
      background: #fff3cd;
      border-left-color: #ffc107;
    }

    .recommendation-item.impact-low {
      background: #f8f9fa;
      border-left-color: #6c757d;
    }

    .rec-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 0.25rem;
    }

    .rec-title {
      font-weight: 600;
      color: #495057;
    }

    .rec-effort {
      font-size: 0.75rem;
      padding: 0.125rem 0.375rem;
      background: #e9ecef;
      border-radius: 10px;
      color: #6c757d;
    }

    .rec-description {
      font-size: 0.875rem;
      color: #6c757d;
      line-height: 1.4;
    }
  `]
})
export class GenerativeCardComponent {
  @Input() data!: CardData | CostCardData;

  get formattedContent(): string {
    return this.data.content.replace(/\n/g, '<br>');
  }

  isCostCard(): boolean {
    return 'costSummary' in this.data;
  }

  formatCostAmount(): string {
    if (this.isCostCard()) {
      const costData = this.data as CostCardData;
      return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: costData.costSummary.currency
      }).format(costData.costSummary.amount);
    }
    return '';
  }

  getCostTrend(): string {
    if (this.isCostCard()) {
      const costData = this.data as CostCardData;
      return `${costData.costSummary.period}`;
    }
    return '';
  }

  getTrendClass(): string {
    if (this.isCostCard()) {
      const costData = this.data as CostCardData;
      return `trend-${costData.costSummary.trend}`;
    }
    return '';
  }

  getTrendIcon(): string {
    if (this.isCostCard()) {
      const costData = this.data as CostCardData;
      switch (costData.costSummary.trend) {
        case TrendDirection.UP: return '↗️';
        case TrendDirection.DOWN: return '↘️';
        case TrendDirection.STABLE: return '→';
        default: return '→';
      }
    }
    return '';
  }

  hasRecommendations(): boolean {
    return this.isCostCard() && (this.data as CostCardData).recommendations.length > 0;
  }

  getRecommendations(): any[] {
    if (this.isCostCard()) {
      return (this.data as CostCardData).recommendations;
    }
    return [];
  }
}