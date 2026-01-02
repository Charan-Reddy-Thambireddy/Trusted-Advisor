import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { 
  ConversationStep, 
  ConversationResponse, 
  UserData, 
  ValidationError,
  CompanySize,
  SeasonalityPattern,
  GrowthRate,
  Priority,
  EffortLevel
} from '../types/generative-ui.types';

@Injectable({
  providedIn: 'root'
})
export class ConversationManagerService {
  private currentStepSubject = new BehaviorSubject<ConversationStep>(ConversationStep.GREETING);
  private collectedDataSubject = new BehaviorSubject<Partial<UserData>>({});
  
  public currentStep$ = this.currentStepSubject.asObservable();
  public collectedData$ = this.collectedDataSubject.asObservable();

  private conversationQuestions = {
    [ConversationStep.GREETING]: "Hello! I'm your AI cost analysis assistant. I'll help you understand the pricing for your project by asking a few questions. Shall we get started?",
    [ConversationStep.BUSINESS_INFO]: "Let's start with your business. What industry are you in, and what's your company size? (startup, small, medium, large, enterprise)",
    [ConversationStep.USAGE_PATTERNS]: "Tell me about your usage patterns. What's your expected monthly volume, and do you have any seasonal patterns?",
    [ConversationStep.REQUIREMENTS]: "What features and integrations do you need? Any compliance requirements?",
    [ConversationStep.PREFERENCES]: "What's your budget range and timeline for this project?",
    [ConversationStep.CONFIRMATION]: "Let me confirm the information I've collected...",
    [ConversationStep.ANALYSIS]: "Perfect! Let me analyze your requirements and calculate the costs...",
    [ConversationStep.RESULTS]: "Here's your cost analysis:"
  };

  constructor() {}

  getCurrentStep(): ConversationStep {
    return this.currentStepSubject.value;
  }

  getCollectedData(): Partial<UserData> {
    return this.collectedDataSubject.value;
  }

  processUserInput(input: string): ConversationResponse {
    const currentStep = this.getCurrentStep();
    const currentData = this.getCollectedData();
    
    // Check for exit commands
    const exitCommands = ['exit', 'quit', 'stop', 'cancel', 'back', 'main menu'];
    if (exitCommands.some(cmd => input.toLowerCase().includes(cmd))) {
      return {
        message: 'Exiting cost analysis mode. You can start a new analysis anytime!',
        nextStep: ConversationStep.GREETING,
        dataUpdates: {},
        validationErrors: []
      };
    }
    
    let response: ConversationResponse;

    switch (currentStep) {
      case ConversationStep.GREETING:
        response = this.handleGreeting(input);
        break;
      case ConversationStep.BUSINESS_INFO:
        response = this.handleBusinessInfo(input, currentData);
        break;
      case ConversationStep.USAGE_PATTERNS:
        response = this.handleUsagePatterns(input, currentData);
        break;
      case ConversationStep.REQUIREMENTS:
        response = this.handleRequirements(input, currentData);
        break;
      case ConversationStep.PREFERENCES:
        response = this.handlePreferences(input, currentData);
        break;
      case ConversationStep.CONFIRMATION:
        response = this.handleConfirmation(input);
        break;
      default:
        response = this.createErrorResponse("I'm not sure how to handle that right now.");
    }

    // Update state
    if (response.dataUpdates) {
      const updatedData = { ...currentData, ...response.dataUpdates };
      this.collectedDataSubject.next(updatedData);
    }
    
    if (response.nextStep !== currentStep) {
      this.currentStepSubject.next(response.nextStep);
    }

    return response;
  }

  private handleGreeting(input: string): ConversationResponse {
    const affirmativeWords = ['yes', 'sure', 'ok', 'okay', 'start', 'begin', 'let\'s go'];
    const isAffirmative = affirmativeWords.some(word => 
      input.toLowerCase().includes(word)
    );

    if (isAffirmative || input.trim().length === 0) {
      return {
        message: this.conversationQuestions[ConversationStep.BUSINESS_INFO],
        nextStep: ConversationStep.BUSINESS_INFO,
        dataUpdates: {},
        validationErrors: [],
        suggestedResponses: ['Technology startup', 'Healthcare medium company', 'E-commerce large business']
      };
    }

    return {
      message: "No problem! When you're ready to get a cost analysis, just let me know. I can help you understand pricing based on your specific needs.",
      nextStep: ConversationStep.GREETING,
      dataUpdates: {},
      validationErrors: []
    };
  }

  private handleBusinessInfo(input: string, currentData: Partial<UserData>): ConversationResponse {
    const validation = this.validateBusinessInfo(input);
    
    if (validation.errors.length > 0) {
      return {
        message: `I need a bit more information. ${validation.errors[0].message} Could you tell me your industry and company size?`,
        nextStep: ConversationStep.BUSINESS_INFO,
        dataUpdates: {},
        validationErrors: validation.errors,
        suggestedResponses: ['Technology startup', 'Healthcare medium company', 'E-commerce large business']
      };
    }

    const businessInfo = this.extractBusinessInfo(input);
    
    return {
      message: `Great! So you're in ${businessInfo.industry} with a ${businessInfo.companySize} company. ${this.conversationQuestions[ConversationStep.USAGE_PATTERNS]}`,
      nextStep: ConversationStep.USAGE_PATTERNS,
      dataUpdates: { businessInfo },
      validationErrors: [],
      suggestedResponses: ['10,000 monthly users, seasonal peaks', '50,000 steady users', '100,000+ users with holiday spikes']
    };
  }

  private handleUsagePatterns(input: string, currentData: Partial<UserData>): ConversationResponse {
    const validation = this.validateUsagePatterns(input);
    
    if (validation.errors.length > 0) {
      return {
        message: `${validation.errors[0].message} Can you provide your expected monthly volume and any seasonal patterns?`,
        nextStep: ConversationStep.USAGE_PATTERNS,
        dataUpdates: {},
        validationErrors: validation.errors,
        suggestedResponses: ['10,000 monthly users, seasonal peaks', '50,000 steady users', '100,000+ users with holiday spikes']
      };
    }

    const usagePatterns = this.extractUsagePatterns(input);
    
    // Also update the businessInfo with monthlyVolume
    const updatedBusinessInfo = {
      industry: currentData.businessInfo?.industry || 'Technology',
      companySize: currentData.businessInfo?.companySize || CompanySize.MEDIUM,
      monthlyVolume: usagePatterns.monthlyVolume
    };
    
    return {
      message: `Perfect! ${usagePatterns.monthlyVolume.toLocaleString()} monthly volume with ${usagePatterns.seasonality} patterns. ${this.conversationQuestions[ConversationStep.REQUIREMENTS]}`,
      nextStep: ConversationStep.REQUIREMENTS,
      dataUpdates: { 
        usagePatterns,
        businessInfo: updatedBusinessInfo
      },
      validationErrors: [],
      suggestedResponses: ['Basic features, no integrations', 'Advanced analytics, CRM integration', 'Enterprise features, multiple integrations, SOC2 compliance']
    };
  }

  private handleRequirements(input: string, currentData: Partial<UserData>): ConversationResponse {
    const requirements = this.extractRequirements(input);
    
    return {
      message: `Got it! You need ${requirements.features.length} features and ${requirements.integrations.length} integrations. ${this.conversationQuestions[ConversationStep.PREFERENCES]}`,
      nextStep: ConversationStep.PREFERENCES,
      dataUpdates: { requirements },
      validationErrors: [],
      suggestedResponses: ['$1,000-$5,000 monthly, 3 months', '$5,000-$15,000 monthly, 6 months', '$15,000+ monthly, 12 months']
    };
  }

  private handlePreferences(input: string, currentData: Partial<UserData>): ConversationResponse {
    const validation = this.validatePreferences(input);
    
    if (validation.errors.length > 0) {
      return {
        message: `${validation.errors[0].message} What's your budget range and timeline?`,
        nextStep: ConversationStep.PREFERENCES,
        dataUpdates: {},
        validationErrors: validation.errors,
        suggestedResponses: ['$1,000-$5,000 monthly, 3 months', '$5,000-$15,000 monthly, 6 months']
      };
    }

    const preferences = this.extractPreferences(input);
    const updatedData = { ...currentData, preferences };
    
    return {
      message: this.generateConfirmationMessage(updatedData as UserData),
      nextStep: ConversationStep.CONFIRMATION,
      dataUpdates: { preferences },
      validationErrors: [],
      suggestedResponses: ['Yes, that\'s correct', 'Let me modify something', 'Start the analysis']
    };
  }

  private handleConfirmation(input: string): ConversationResponse {
    const affirmativeWords = ['yes', 'correct', 'right', 'accurate', 'start', 'analyze', 'proceed'];
    const isConfirmed = affirmativeWords.some(word => 
      input.toLowerCase().includes(word)
    );

    if (isConfirmed) {
      return {
        message: this.conversationQuestions[ConversationStep.ANALYSIS],
        nextStep: ConversationStep.ANALYSIS,
        dataUpdates: {},
        validationErrors: []
      };
    }

    return {
      message: "What would you like to modify? I can go back to any section to update your information.",
      nextStep: ConversationStep.CONFIRMATION,
      dataUpdates: {},
      validationErrors: [],
      suggestedResponses: ['Change business info', 'Update usage patterns', 'Modify requirements', 'Adjust budget']
    };
  }

  private validateBusinessInfo(input: string): { errors: ValidationError[] } {
    const errors: ValidationError[] = [];
    
    if (!input || input.trim().length < 3) {
      errors.push({
        field: 'businessInfo',
        message: 'Please provide your industry and company size.',
        severity: 'error'
      });
    }

    const hasCompanySize = Object.values(CompanySize).some(size => 
      input.toLowerCase().includes(size)
    );
    
    if (!hasCompanySize) {
      errors.push({
        field: 'companySize',
        message: 'Please specify your company size (startup, small, medium, large, or enterprise).',
        severity: 'error'
      });
    }

    return { errors };
  }

  private validateUsagePatterns(input: string): { errors: ValidationError[] } {
    const errors: ValidationError[] = [];
    
    const numberMatch = input.match(/\d+/);
    if (!numberMatch) {
      errors.push({
        field: 'monthlyVolume',
        message: 'Please provide your expected monthly volume (number of users, transactions, etc.).',
        severity: 'error'
      });
    }

    return { errors };
  }

  private validatePreferences(input: string): { errors: ValidationError[] } {
    const errors: ValidationError[] = [];
    
    const numberMatch = input.match(/\$?\d+/);
    if (!numberMatch) {
      errors.push({
        field: 'budget',
        message: 'Please provide your budget range with numbers.',
        severity: 'error'
      });
    }

    return { errors };
  }

  private extractBusinessInfo(input: string): any {
    const companySize = Object.values(CompanySize).find(size => 
      input.toLowerCase().includes(size)
    ) || CompanySize.MEDIUM;

    // Extract industry from input (simplified)
    const industry = input.toLowerCase()
      .replace(companySize, '')
      .replace(/company|business|startup|enterprise/g, '')
      .trim() || 'technology';

    return {
      industry: industry.charAt(0).toUpperCase() + industry.slice(1),
      companySize,
      monthlyVolume: 0 // Will be set in usage patterns
    };
  }

  private extractUsagePatterns(input: string): any {
    const numberMatch = input.match(/(\d+(?:,\d+)*)/);
    const monthlyVolume = numberMatch ? parseInt(numberMatch[1].replace(/,/g, '')) : 10000;

    let seasonality = SeasonalityPattern.NONE;
    if (input.toLowerCase().includes('seasonal') || input.toLowerCase().includes('holiday')) {
      seasonality = SeasonalityPattern.SEASONAL;
    }

    return {
      peakHours: [{ start: '09:00', end: '17:00' }],
      seasonality,
      growthProjection: GrowthRate.MODERATE,
      monthlyVolume
    };
  }

  private extractRequirements(input: string): any {
    // Simplified extraction - in real implementation, use NLP
    const features = [
      { name: 'Basic Analytics', required: true, priority: Priority.HIGH },
      { name: 'User Management', required: true, priority: Priority.MEDIUM }
    ];

    const integrations = [];
    if (input.toLowerCase().includes('crm')) {
      integrations.push({ system: 'CRM', type: 'API', complexity: EffortLevel.MEDIUM });
    }

    const compliance = [];
    if (input.toLowerCase().includes('soc2') || input.toLowerCase().includes('compliance')) {
      compliance.push({ standard: 'SOC2', required: true, cost: 5000 });
    }

    return { features, integrations, compliance };
  }

  private extractPreferences(input: string): any {
    const budgetMatch = input.match(/\$?(\d+(?:,\d+)*)/g);
    let min = 1000, max = 5000;
    
    if (budgetMatch && budgetMatch.length >= 2) {
      min = parseInt(budgetMatch[0].replace(/[$,]/g, ''));
      max = parseInt(budgetMatch[1].replace(/[$,]/g, ''));
    } else if (budgetMatch && budgetMatch.length === 1) {
      const amount = parseInt(budgetMatch[0].replace(/[$,]/g, ''));
      min = amount * 0.8;
      max = amount * 1.2;
    }

    const timelineMatch = input.match(/(\d+)\s*(month|week)/i);
    const months = timelineMatch ? parseInt(timelineMatch[1]) : 3;

    return {
      budget: { min, max, currency: 'USD' },
      timeline: {
        start: new Date(),
        end: new Date(Date.now() + months * 30 * 24 * 60 * 60 * 1000),
        milestones: []
      },
      priorities: [Priority.HIGH, Priority.MEDIUM]
    };
  }

  private generateConfirmationMessage(userData: UserData): string {
    const business = userData.businessInfo;
    const usage = userData.usagePatterns;
    const prefs = userData.preferences;

    return `Let me confirm your information:
    
• Industry: ${business?.industry}
• Company Size: ${business?.companySize}
• Monthly Volume: ${usage?.monthlyVolume?.toLocaleString()}
• Budget Range: $${prefs?.budget?.min?.toLocaleString()} - $${prefs?.budget?.max?.toLocaleString()}
• Features: ${userData.requirements?.features?.length || 0} required features
• Integrations: ${userData.requirements?.integrations?.length || 0} integrations

Is this information correct?`;
  }

  private createErrorResponse(message: string): ConversationResponse {
    return {
      message,
      nextStep: this.getCurrentStep(),
      dataUpdates: {},
      validationErrors: [{
        field: 'general',
        message: 'Unexpected error occurred',
        severity: 'error'
      }]
    };
  }

  isDataCollectionComplete(): boolean {
    const data = this.getCollectedData();
    return !!(
      data.businessInfo?.industry &&
      data.businessInfo?.companySize &&
      data.usagePatterns?.monthlyVolume &&
      data.preferences?.budget
    );
  }

  resetConversation(): void {
    this.currentStepSubject.next(ConversationStep.GREETING);
    this.collectedDataSubject.next({});
  }

  getNextQuestion(): string {
    const currentStep = this.getCurrentStep();
    return this.conversationQuestions[currentStep] || "How can I help you?";
  }
}