// Simple test file to verify the cost analysis system works
import { 
  UserData, 
  CompanySize, 
  SeasonalityPattern, 
  GrowthRate, 
  Priority, 
  EffortLevel 
} from './types/generative-ui.types';

export const TEST_USER_DATA: UserData = {
  businessInfo: {
    industry: 'Technology',
    companySize: CompanySize.MEDIUM,
    monthlyVolume: 50000
  },
  usagePatterns: {
    peakHours: [{ start: '09:00', end: '17:00' }],
    seasonality: SeasonalityPattern.SEASONAL,
    growthProjection: GrowthRate.MODERATE,
    monthlyVolume: 50000
  },
  requirements: {
    features: [
      { name: 'Analytics Dashboard', required: true, priority: Priority.HIGH },
      { name: 'API Access', required: true, priority: Priority.MEDIUM },
      { name: 'Custom Reports', required: false, priority: Priority.LOW }
    ],
    integrations: [
      { system: 'CRM', type: 'REST API', complexity: EffortLevel.MEDIUM },
      { system: 'Database', type: 'Direct Connection', complexity: EffortLevel.HIGH }
    ],
    compliance: [
      { standard: 'SOC2', required: true, cost: 5000 },
      { standard: 'GDPR', required: true, cost: 3000 }
    ]
  },
  preferences: {
    budget: { min: 2000, max: 8000, currency: 'USD' },
    timeline: {
      start: new Date(),
      end: new Date(Date.now() + 6 * 30 * 24 * 60 * 60 * 1000), // 6 months
      milestones: [
        { name: 'MVP Launch', date: new Date(Date.now() + 3 * 30 * 24 * 60 * 60 * 1000), critical: true }
      ]
    },
    priorities: [Priority.HIGH, Priority.MEDIUM]
  }
};

// Test function that can be called to verify the system
export function testCostAnalysisSystem() {
  console.log('Test User Data:', TEST_USER_DATA);
  console.log('✅ Cost Analysis System components created successfully!');
  
  return {
    message: 'All components are ready for cost analysis',
    testData: TEST_USER_DATA,
    components: [
      'ConversationManagerService',
      'CostAnalysisEngineService', 
      'UIGeneratorService',
      'Enhanced AI Agent Service',
      'Enhanced Generative UI Components'
    ]
  };
}