import { Component, Input, OnInit, ViewChild, ElementRef, AfterViewInit, OnDestroy } from '@angular/core';
import { Chart, ChartConfiguration, registerables } from 'chart.js';
import { ChartData, CostChartData } from '../../types/generative-ui.types';

Chart.register(...registerables);

@Component({
  selector: 'app-generative-chart',
  standalone: true,
  template: `
    <div class="chart-container">
      <canvas #chartCanvas></canvas>
    </div>
  `,
  styles: [`
    .chart-container {
      position: relative;
      height: 400px;
      width: 100%;
      margin: 1rem 0;
    }
  `]
})
export class GenerativeChartComponent implements OnInit, AfterViewInit, OnDestroy {
  @Input() data!: ChartData | CostChartData;
  @ViewChild('chartCanvas', { static: true }) chartCanvas!: ElementRef<HTMLCanvasElement>;
  
  private chart?: Chart;

  ngOnInit() {
    // Component initialization
  }

  ngAfterViewInit() {
    this.createChart();
  }

  private createChart() {
    if (this.chart) {
      this.chart.destroy();
    }

    const ctx = this.chartCanvas.nativeElement.getContext('2d');
    if (!ctx) return;

    const config: ChartConfiguration = {
      type: this.data.type,
      data: {
        labels: this.data.labels,
        datasets: this.data.datasets
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        ...this.getEnhancedOptions()
      }
    };

    this.chart = new Chart(ctx, config);
  }

  private getEnhancedOptions(): any {
    let options = { ...this.data.options };

    // Add cost-specific enhancements if this is a CostChartData
    if (this.isCostChart(this.data)) {
      const costData = this.data as CostChartData;
      
      // Add cost formatting for tooltips
      options = {
        ...options,
        plugins: {
          ...options.plugins,
          tooltip: {
            callbacks: {
              label: (context: any) => {
                const value = context.parsed.y || context.parsed;
                return `${context.dataset.label}: $${value.toLocaleString()}`;
              }
            }
          }
        }
      };

      // Add annotations if present
      if (costData.annotations && costData.annotations.length > 0) {
        options.plugins = {
          ...options.plugins,
          annotation: {
            annotations: costData.annotations.map(ann => ({
              type: 'point',
              xValue: ann.x,
              yValue: ann.y,
              backgroundColor: this.getAnnotationColor(ann.type),
              borderColor: this.getAnnotationColor(ann.type),
              borderWidth: 2,
              radius: 6
            }))
          }
        };
      }
    }

    return options;
  }

  private isCostChart(data: ChartData | CostChartData): data is CostChartData {
    return 'costMetrics' in data;
  }

  private getAnnotationColor(type: string): string {
    switch (type) {
      case 'optimization': return '#28a745';
      case 'warning': return '#ffc107';
      case 'info': return '#17a2b8';
      default: return '#6c757d';
    }
  }

  ngOnDestroy() {
    if (this.chart) {
      this.chart.destroy();
    }
  }
}