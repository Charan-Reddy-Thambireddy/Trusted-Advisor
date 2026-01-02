import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TableData, CostTableData } from '../../types/generative-ui.types';

@Component({
  selector: 'app-generative-table',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="table-container">
      <table class="data-table">
        <thead>
          <tr>
            <th *ngFor="let header of data.headers">{{ header }}</th>
          </tr>
        </thead>
        <tbody>
          <tr *ngFor="let row of data.rows; let i = index" 
              [class.highlight-row]="shouldHighlightRow(row, i)">
            <td *ngFor="let cell of row; let j = index" 
                [class]="getCellClass(cell, j)"
                [innerHTML]="formatCell(cell, j)">
            </td>
          </tr>
          <tr *ngIf="hasSummaryRow()" class="summary-row">
            <td [attr.colspan]="data.headers.length" class="summary-content">
              <strong>{{ getSummaryLabel() }}</strong>
              <span class="summary-values">{{ getSummaryValues() }}</span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  `,
  styles: [`
    .table-container {
      margin: 1rem 0;
      overflow-x: auto;
      border-radius: 8px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    }

    .data-table {
      width: 100%;
      border-collapse: collapse;
      background: white;
    }

    .data-table th {
      background: #f8f9fa;
      padding: 12px 16px;
      text-align: left;
      font-weight: 600;
      color: #495057;
      border-bottom: 2px solid #dee2e6;
    }

    .data-table td {
      padding: 12px 16px;
      border-bottom: 1px solid #dee2e6;
      color: #495057;
    }

    .data-table tr:hover {
      background: #f8f9fa;
    }

    .data-table tr:last-child td {
      border-bottom: none;
    }

    .highlight-row {
      background: #fff3cd !important;
    }

    .currency-cell {
      text-align: right;
      font-weight: 600;
      color: #28a745;
    }

    .percentage-cell {
      text-align: right;
      font-weight: 500;
    }

    .number-cell {
      text-align: right;
    }

    .summary-row {
      background: #e9ecef !important;
      font-weight: 600;
    }

    .summary-content {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .summary-values {
      color: #28a745;
    }
  `]
})
export class GenerativeTableComponent {
  @Input() data!: TableData | CostTableData;

  shouldHighlightRow(row: any[], index: number): boolean {
    if (this.isCostTable(this.data)) {
      const costData = this.data as CostTableData;
      return costData.highlightRules?.some(rule => 
        rule.condition(row[this.getColumnIndex(rule.column)])
      ) || false;
    }
    return false;
  }

  getCellClass(cell: any, columnIndex: number): string {
    if (this.isCostTable(this.data)) {
      const costData = this.data as CostTableData;
      const column = costData.costColumns?.[columnIndex];
      
      if (column) {
        switch (column.type) {
          case 'currency': return 'currency-cell';
          case 'percentage': return 'percentage-cell';
          case 'number': return 'number-cell';
          default: return '';
        }
      }
    }
    return '';
  }

  formatCell(cell: any, columnIndex: number): string {
    if (this.isCostTable(this.data)) {
      const costData = this.data as CostTableData;
      const column = costData.costColumns?.[columnIndex];
      
      if (column) {
        switch (column.type) {
          case 'currency':
            const amount = typeof cell === 'string' ? parseFloat(cell.replace(/[$,]/g, '')) : cell;
            return new Intl.NumberFormat('en-US', {
              style: 'currency',
              currency: 'USD'
            }).format(amount);
          case 'percentage':
            const percent = typeof cell === 'string' ? parseFloat(cell.replace('%', '')) : cell;
            return `${percent.toFixed(1)}%`;
          case 'number':
            const num = typeof cell === 'string' ? parseFloat(cell.replace(/,/g, '')) : cell;
            return num.toLocaleString();
          default:
            return cell.toString();
        }
      }
    }
    return cell.toString();
  }

  hasSummaryRow(): boolean {
    return this.isCostTable(this.data) && !!(this.data as CostTableData).summaryRow;
  }

  getSummaryLabel(): string {
    if (this.isCostTable(this.data)) {
      return (this.data as CostTableData).summaryRow?.label || 'Total';
    }
    return 'Total';
  }

  getSummaryValues(): string {
    if (this.isCostTable(this.data)) {
      const summaryRow = (this.data as CostTableData).summaryRow;
      if (summaryRow?.values) {
        return Object.entries(summaryRow.values)
          .map(([key, value]) => `${key}: ${this.formatSummaryValue(value)}`)
          .join(' | ');
      }
    }
    return '';
  }

  private formatSummaryValue(value: any): string {
    if (typeof value === 'number') {
      return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
      }).format(value);
    }
    return value.toString();
  }

  private isCostTable(data: TableData | CostTableData): data is CostTableData {
    return 'costColumns' in data;
  }

  private getColumnIndex(columnKey: string): number {
    if (this.isCostTable(this.data)) {
      const costData = this.data as CostTableData;
      return costData.costColumns?.findIndex(col => col.key === columnKey) || 0;
    }
    return 0;
  }
}