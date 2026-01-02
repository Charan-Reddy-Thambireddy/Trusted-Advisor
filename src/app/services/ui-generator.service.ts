import { Injectable } from '@angular/core';
import { 
  GenerativeComponent,
  EnterprisePricingData,
  TestingInputData,
  CostCardData,
  CostChartData,
  CostTableData,
  ChartData,
  CardData
} from '../types/generative-ui.types';

@Injectable({
  providedIn: 'root'
})
export class UIGeneratorService {

  constructor() { }

  createPricingCalculator(initialData?: TestingInputData): GenerativeComponent {
    return {
      id: this.generateId(),
      type: 'pricing-calculator',
      data: {
        title: 'Enterprise Testing Cost Calculator',
        initialValues: initialData || {
          numberOfTestCases: 0,
          testRunsPerMonth: 0,
          numberOfEngineers: 0
        }
      }
    };
  }

  private createCostSummaryCard(summary: any): GenerativeComponent {
    const cardData: CostCardData = {
      title: 'Cost Analysis Summary',
      content: `Your total ${summary.period} cost is ${this.formatCurrency(summary.totalCost)}.

Main cost drivers:
${summary.mainDrivers.map((driver: string) => `• ${driver}`).join('\n')}

Current trend: ${this.getTrendDescription(summary.trend)}`,
      costSummary: {
        amount: summary.totalCost,
        currency: summary.currency,
        period: summary.period,
        trend: summary.trend
      },
      recommendations: []
    };

    return {
      id: this.generateId(),
      type: 'card',
      data: cardData
    };
  }

  private createCostBreakdownPieChart(breakdown: any): GenerativeComponent {
    const chartData: CostChartData = {
      type: 'pie',
      labels: breakdown.categories.map((cat: any) => cat.name),
      datasets: [{
        label: 'Cost Distribution',
        data: breakdown.categories.map((cat: any) => cat.amount),
        backgroundColor: [
          '#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF',
          '#FF9F40', '#FF6384', '#C9CBCF', '#4BC0C0', '#FF6384'
        ]
      }],
      options: {
        responsive: true,
        plugins: {
          title: {
            display: true,
            text: 'Cost Breakdown by Category'
          },
          legend: {
            position: 'bottom'
          },
          tooltip: {
            callbacks: {
              label: (context: any) => {
                const value = context.parsed;
                const total = context.dataset.data.reduce((a: number, b: number) => a + b, 0);
                const percentage = ((value / total) * 100).toFixed(1);
                return `${context.label}: ${this.formatCurrency(value)} (${percentage}%)`;
              }
            }
          }
        }
      },
      costMetrics: {
        totalCost: breakdown.categories.reduce((sum: number, cat: any) => sum + cat.amount, 0),
        costPerUnit: 0
      },
      annotations: []
    };

    return {
      id: this.generateId(),
      type: 'chart',
      data: chartData
    };
  }

  private createCostBreakdownBarChart(breakdown: any): GenerativeComponent {
    const chartData: CostChartData = {
      type: 'bar',
      labels: breakdown.categories.map((cat: any) => cat.name),
      datasets: [{
        label: 'Cost Amount',
        data: breakdown.categories.map((cat: any) => cat.amount),
        backgroundColor: '#36A2EB',
        borderColor: '#36A2EB',
        borderWidth: 1
      }],
      options: {
        responsive: true,
        plugins: {
          title: {
            display: true,
            text: 'Cost Breakdown by Category'
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            ticks: {
              callback: (value: any) => this.formatCurrency(value)
            }
          }
        }
      },
      costMetrics: {
        totalCost: breakdown.categories.reduce((sum: number, cat: any) => sum + cat.amount, 0),
        costPerUnit: 0
      },
      annotations: []
    };

    return {
      id: this.generateId(),
      type: 'chart',
      data: chartData
    };
  }

  private createCostBreakdownTable(breakdown: any): GenerativeComponent {
    const headers = ['Category', 'Amount', 'Percentage', 'Subcategories'];
    const rows = breakdown.categories.map((category: any) => [
      category.name,
      category.amount,
      category.percentage,
      category.subcategories.length
    ]);

    const totalAmount = breakdown.categories.reduce((sum: number, cat: any) => sum + cat.amount, 0);

    const tableData: CostTableData = {
      headers,
      rows,
      costColumns: [
        { key: 'category', label: 'Category', type: 'text' },
        { key: 'amount', label: 'Amount', type: 'currency' },
        { key: 'percentage', label: 'Percentage', type: 'percentage' },
        { key: 'subcategories', label: 'Subcategories', type: 'number' }
      ],
      summaryRow: {
        label: 'Total',
        values: {
          amount: totalAmount,
          percentage: 100
        },
        highlight: true
      },
      highlightRules: [
        {
          column: 'percentage',
          condition: (value: number) => value > 50,
          style: 'highlight-high'
        }
      ]
    };

    return {
      id: this.generateId(),
      type: 'table',
      data: tableData
    };
  }

  private createTimelineChart(timeline: any[]): GenerativeComponent {
    const chartData: ChartData = {
      type: 'line',
      labels: timeline.map(item => item.period),
      datasets: [{
        label: 'Cost Over Time',
        data: timeline.map(item => item.amount),
        backgroundColor: 'rgba(54, 162, 235, 0.2)',
        borderColor: 'rgba(54, 162, 235, 1)',
        borderWidth: 2
      }],
      options: {
        responsive: true,
        plugins: {
          title: {
            display: true,
            text: 'Cost Timeline'
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            ticks: {
              callback: (value: any) => this.formatCurrency(value)
            }
          }
        }
      }
    };

    return {
      id: this.generateId(),
      type: 'chart',
      data: chartData
    };
  }

  private createScenariosChart(scenarios: any[]): GenerativeComponent {
    const chartData: ChartData = {
      type: 'bar',
      labels: scenarios.map(scenario => scenario.name),
      datasets: [
        {
          label: 'Total Cost',
          data: scenarios.map(scenario => scenario.totalCost),
          backgroundColor: '#36A2EB'
        },
        {
          label: 'Potential Savings',
          data: scenarios.map(scenario => scenario.savings),
          backgroundColor: '#28a745'
        }
      ],
      options: {
        responsive: true,
        plugins: {
          title: {
            display: true,
            text: 'Cost Scenarios Comparison'
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            ticks: {
              callback: (value: any) => this.formatCurrency(value)
            }
          }
        }
      }
    };

    return {
      id: this.generateId(),
      type: 'chart',
      data: chartData
    };
  }

  private createProjectionsChart(projections: any[]): GenerativeComponent {
    const chartData: ChartData = {
      type: 'line',
      labels: projections.map(proj => proj.period),
      datasets: [{
        label: 'Projected Cost',
        data: projections.map(proj => proj.projectedCost),
        backgroundColor: 'rgba(255, 99, 132, 0.2)',
        borderColor: 'rgba(255, 99, 132, 1)',
        borderWidth: 2
      }],
      options: {
        responsive: true,
        plugins: {
          title: {
            display: true,
            text: 'Cost Projections'
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            ticks: {
              callback: (value: any) => this.formatCurrency(value)
            }
          }
        }
      }
    };

    return {
      id: this.generateId(),
      type: 'chart',
      data: chartData
    };
  }

  private createOptimizationsCard(optimizations: any[]): GenerativeComponent {
    const totalSavings = optimizations.reduce((sum, opt) => sum + opt.potentialSavings, 0);
    
    const cardData: CardData = {
      title: 'Cost Optimization Opportunities',
      content: `We identified ${optimizations.length} optimization opportunities with potential savings of ${this.formatCurrency(totalSavings)}.

${optimizations.map((opt, index) => 
  `${index + 1}. ${opt.title}
   Savings: ${this.formatCurrency(opt.potentialSavings)}
   Effort: ${opt.implementationEffort}
   ${opt.description}`
).join('\n\n')}`
    };

    return {
      id: this.generateId(),
      type: 'card',
      data: cardData
    };
  }

  private createComparisonsTable(comparisons: any[]): GenerativeComponent {
    const headers = ['Scenario', 'Current Cost', 'Alternative Cost', 'Savings', 'Key Tradeoffs'];
    const rows = comparisons.map(comp => [
      comp.scenario,
      comp.currentCost,
      comp.alternativeCost,
      comp.savings,
      comp.tradeoffs.join(', ')
    ]);

    const tableData: CostTableData = {
      headers,
      rows,
      costColumns: [
        { key: 'scenario', label: 'Scenario', type: 'text' },
        { key: 'current', label: 'Current Cost', type: 'currency' },
        { key: 'alternative', label: 'Alternative Cost', type: 'currency' },
        { key: 'savings', label: 'Savings', type: 'currency' },
        { key: 'tradeoffs', label: 'Key Tradeoffs', type: 'text' }
      ],
      summaryRow: {
        label: 'Best Option',
        values: {
          savings: Math.max(...comparisons.map(c => c.savings))
        },
        highlight: true
      },
      highlightRules: [
        {
          column: 'savings',
          condition: (value: number) => value > 0,
          style: 'positive-savings'
        }
      ]
    };

    return {
      id: this.generateId(),
      type: 'table',
      data: tableData
    };
  }

  private formatCurrency(amount: number): string {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  }

  private getTrendDescription(trend: string): string {
    switch (trend) {
      case 'up': return 'Increasing costs expected';
      case 'down': return 'Decreasing costs expected';
      case 'stable': return 'Stable costs expected';
      default: return 'Trend analysis unavailable';
    }
  }

  private generateId(): string {
    return Math.random().toString(36).substr(2, 9);
  }

  // Dynamic view update methods
  updateComponentView(component: GenerativeComponent, viewType: string): GenerativeComponent {
    // Clone the component to avoid mutation
    const updatedComponent = { ...component };

    switch (component.type) {
      case 'chart':
        updatedComponent.data = this.updateChartView(component.data, viewType);
        break;
      case 'table':
        updatedComponent.data = this.updateTableView(component.data, viewType);
        break;
      case 'card':
        updatedComponent.data = this.updateCardView(component.data, viewType);
        break;
    }

    return updatedComponent;
  }

  private updateChartView(chartData: any, viewType: string): any {
    const updatedData = { ...chartData };

    switch (viewType) {
      case 'detailed':
        updatedData.options = {
          ...updatedData.options,
          plugins: {
            ...updatedData.options.plugins,
            legend: { display: true, position: 'bottom' },
            tooltip: { enabled: true }
          }
        };
        break;
      case 'simplified':
        updatedData.options = {
          ...updatedData.options,
          plugins: {
            ...updatedData.options.plugins,
            legend: { display: false },
            tooltip: { enabled: false }
          }
        };
        break;
    }

    return updatedData;
  }

  private updateTableView(tableData: any, viewType: string): any {
    const updatedData = { ...tableData };

    switch (viewType) {
      case 'summary':
        // Show only summary row and key columns
        updatedData.headers = updatedData.headers.slice(0, 3);
        updatedData.rows = updatedData.rows.map((row: any[]) => row.slice(0, 3));
        break;
      case 'detailed':
        // Show all columns and add additional details
        // Keep original data
        break;
    }

    return updatedData;
  }

  private updateCardView(cardData: any, viewType: string): any {
    const updatedData = { ...cardData };

    switch (viewType) {
      case 'compact':
        // Truncate content for compact view
        if (updatedData.content.length > 200) {
          updatedData.content = updatedData.content.substring(0, 200) + '...';
        }
        break;
      case 'expanded':
        // Keep full content
        break;
    }

    return updatedData;
  }
}