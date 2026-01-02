export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  components?: GenerativeComponent[];
}

export interface GenerativeComponent {
  id: string;
  type: 'pricing-calculator' | 'card' | 'chart' | 'table' | 'form';
  data: any;
  config?: any;
}

export interface ChartData {
  type: 'line' | 'bar' | 'pie' | 'doughnut' | 'radar';
  labels: string[];
  datasets: {
    label: string;
    data: number[];
    backgroundColor?: string | string[];
    borderColor?: string | string[];
    borderWidth?: number;
  }[];
  options?: any;
}

export interface TableData {
  headers: string[];
  rows: any[][];
}

export interface FormData {
  fields: FormField[];
  onSubmit?: (data: any) => void;
}

export interface FormField {
  name: string;
  type: 'text' | 'number' | 'email' | 'select' | 'textarea' | 'checkbox';
  label: string;
  required?: boolean;
  options?: string[];
  value?: any;
}

export interface CardData {
  title: string;
  content: string;
  actions?: CardAction[];
}

export interface CardAction {
  label: string;
  action: () => void;
}

// Enums
export enum ConversationStep {
  GREETING = 'greeting',
  BUSINESS_INFO = 'business_info',
  USAGE_PATTERNS = 'usage_patterns',
  REQUIREMENTS = 'requirements',
  PREFERENCES = 'preferences',
  CONFIRMATION = 'confirmation',
  ANALYSIS = 'analysis',
  RESULTS = 'results'
}

export enum CompanySize {
  STARTUP = 'startup',
  SMALL = 'small',
  MEDIUM = 'medium',
  LARGE = 'large',
  ENTERPRISE = 'enterprise'
}

export enum OptimizationCategory {
  USAGE_OPTIMIZATION = 'usage_optimization',
  FEATURE_ADJUSTMENT = 'feature_adjustment',
  TIMING_OPTIMIZATION = 'timing_optimization',
  VOLUME_DISCOUNT = 'volume_discount',
  ALTERNATIVE_SOLUTION = 'alternative_solution'
}

export enum EffortLevel {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high'
}

export enum TrendDirection {
  UP = 'up',
  DOWN = 'down',
  STABLE = 'stable'
}

export enum TimePeriod {
  MONTHLY = 'monthly',
  QUARTERLY = 'quarterly',
  YEARLY = 'yearly'
}

export enum SeasonalityPattern {
  NONE = 'none',
  SEASONAL = 'seasonal',
  HOLIDAY_DRIVEN = 'holiday_driven',
  BUSINESS_CYCLE = 'business_cycle'
}

export enum GrowthRate {
  DECLINING = 'declining',
  STABLE = 'stable',
  MODERATE = 'moderate',
  HIGH = 'high',
  AGGRESSIVE = 'aggressive'
}

export enum Priority {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  CRITICAL = 'critical'
}

// Supporting Types
export interface TimeRange {
  start: string;
  end: string;
}

export interface FeatureRequirement {
  name: string;
  required: boolean;
  priority: Priority;
}

export interface IntegrationRequirement {
  system: string;
  type: string;
  complexity: EffortLevel;
}

export interface ComplianceRequirement {
  standard: string;
  required: boolean;
  cost: number;
}

export interface BudgetRange {
  min: number;
  max: number;
  currency: string;
}

export interface Timeline {
  start: Date;
  end: Date;
  milestones: Milestone[];
}

export interface Milestone {
  name: string;
  date: Date;
  critical: boolean;
}

// Cost Analysis Types
export interface UserData {
  businessInfo: {
    industry: string;
    companySize: CompanySize;
    monthlyVolume: number;
  };
  usagePatterns: {
    peakHours: TimeRange[];
    seasonality: SeasonalityPattern;
    growthProjection: GrowthRate;
    monthlyVolume: number;
  };
  requirements: {
    features: FeatureRequirement[];
    integrations: IntegrationRequirement[];
    compliance: ComplianceRequirement[];
  };
  preferences: {
    budget: BudgetRange;
    timeline: Timeline;
    priorities: Priority[];
  };
}

export interface CostAnalysis {
  summary: CostSummary;
  breakdown: CostBreakdown;
  projections: CostProjection[];
  optimizations: OptimizationSuggestion[];
  comparisons: ComparisonAnalysis[];
}

export interface CostBreakdown {
  categories: CostCategory[];
  timeline: TimelineCost[];
  scenarios: ScenarioCost[];
}

export interface CostSummary {
  totalCost: number;
  currency: string;
  period: TimePeriod;
  trend: TrendDirection;
  mainDrivers: string[];
  confidence: number;
}

export interface OptimizationSuggestion {
  id: string;
  title: string;
  description: string;
  potentialSavings: number;
  implementationEffort: EffortLevel;
  category: OptimizationCategory;
  applicableScenarios: string[];
}

export interface CostCategory {
  name: string;
  amount: number;
  percentage: number;
  description: string;
  subcategories: SubCostCategory[];
}

export interface SubCostCategory {
  name: string;
  amount: number;
  description: string;
}

export interface TimelineCost {
  period: string;
  amount: number;
  breakdown: { [key: string]: number };
}

export interface ScenarioCost {
  name: string;
  description: string;
  totalCost: number;
  savings: number;
}

export interface CostProjection {
  period: string;
  projectedCost: number;
  confidence: number;
  factors: string[];
  timeframe: number;
  assumptions: string[];
}

export interface ComparisonAnalysis {
  scenario: string;
  currentCost: number;
  alternativeCost: number;
  savings: number;
  tradeoffs: string[];
}

// Conversation Management Types
export interface ConversationResponse {
  message: string;
  nextStep: ConversationStep;
  dataUpdates: Partial<UserData>;
  validationErrors: ValidationError[];
  suggestedResponses?: string[];
}

export interface ValidationError {
  field: string;
  message: string;
  severity: 'error' | 'warning';
}

// Pricing Model Types
export interface PricingModel {
  id: string;
  name: string;
  description: string;
  calculator: (userData: UserData) => CostCalculation;
  applicabilityRules: ApplicabilityRule[];
}

export interface CostCalculation {
  baseCost: number;
  variableCosts: VariableCost[];
  fixedCosts: FixedCost[];
  discounts: Discount[];
  totalCost: number;
}

export interface VariableCost {
  name: string;
  unitCost: number;
  units: number;
  totalCost: number;
}

export interface FixedCost {
  name: string;
  amount: number;
  frequency: 'monthly' | 'yearly' | 'one-time';
}

export interface Discount {
  name: string;
  type: 'percentage' | 'fixed';
  value: number;
  appliedAmount: number;
}

export interface ApplicabilityRule {
  condition: string;
  applies: boolean;
}

// Enhanced Generative UI Types for Cost Analysis
export interface CostChartData extends ChartData {
  costMetrics: {
    totalCost: number;
    costPerUnit: number;
    projectedSavings?: number;
  };
  annotations: CostAnnotation[];
}

export interface CostAnnotation {
  x: number | string;
  y: number;
  text: string;
  type: 'optimization' | 'warning' | 'info';
}

export interface CostTableData extends TableData {
  costColumns: CostColumn[];
  summaryRow: SummaryRow;
  highlightRules: HighlightRule[];
}

export interface CostColumn {
  key: string;
  label: string;
  type: 'currency' | 'percentage' | 'number' | 'text';
  format?: string;
}

export interface SummaryRow {
  label: string;
  values: { [key: string]: any };
  highlight: boolean;
}

export interface HighlightRule {
  column: string;
  condition: (value: any) => boolean;
  style: string;
}

export interface CostCardData extends CardData {
  costSummary: {
    amount: number;
    currency: string;
    period: TimePeriod;
    trend: TrendDirection;
  };
  recommendations: Recommendation[];
}

export interface Recommendation {
  title: string;
  description: string;
  impact: 'high' | 'medium' | 'low';
  effort: EffortLevel;
}

// Enterprise Pricing Calculator Types
export interface EnterprisePricingData {
  cachedPlaywrightActions: number;
  aiBrowsingActions: number;
  aiAssertions: number;
  aiExtractions: number;
}

export interface TestingInputData {
  numberOfTestCases: number;
  testRunsPerMonth: number;
  numberOfEngineers: number;
}

export interface TestingAssumptions {
  actionsPerTest: number;
  aiActionsPercentage: number; // Percentage of actions that are AI actions
  aiExtractionRate: number; // Percentage of actions that are AI extractions
}

export interface PricingBreakdown {
  cachedPlaywrightCost: number;
  aiBrowsingCost: number;
  aiAssertionsCost: number;
  aiExtractionsCost: number;
  totalCost: number;
}

export interface PricingRates {
  cachedPlaywright: number;
  aiBrowsing: number;
  aiAssertions: number;
  aiExtractions: number;
}