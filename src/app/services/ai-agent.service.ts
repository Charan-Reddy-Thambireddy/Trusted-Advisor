import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, delay, of } from 'rxjs';
import { 
  Message, 
  GenerativeComponent,
  TestingInputData,
  ConversationStep
} from '../types/generative-ui.types';

@Injectable({
  providedIn: 'root'
})
export class AIAgentService {
  private messagesSubject = new BehaviorSubject<Message[]>([]);
  public messages$ = this.messagesSubject.asObservable();
  
  private isTypingSubject = new BehaviorSubject<boolean>(false);
  public isTyping$ = this.isTypingSubject.asObservable();

  // Conversation state
  private currentStep: ConversationStep = ConversationStep.GREETING;
  private collectedData: TestingInputData = {
    numberOfTestCases: 0,
    testRunsPerMonth: 0,
    numberOfEngineers: 0
  };

  constructor() {
    // Add welcome message without calculator
    this.addMessage({
      id: this.generateId(),
      role: 'assistant',
      content: 'Hello! 👋 I\'m here to help you calculate your enterprise testing costs.\n\nTo provide you with an accurate cost analysis, I\'ll need to gather some information about your testing setup.\n\nLet\'s start with the first question:\n\n**How many test cases do you have in your test suite?**\n\n💡 This includes all automated tests (unit, integration, e2e, etc.)',
      timestamp: new Date(),
      components: []
    });
  }

  sendMessage(content: string): Observable<Message> {
    // Add user message
    const userMessage: Message = {
      id: this.generateId(),
      role: 'user',
      content,
      timestamp: new Date(),
      components: []
    };
    
    this.addMessage(userMessage);
    this.isTypingSubject.next(true);

    // Generate response based on conversation step
    return this.generateConversationalResponse(content).pipe(
      delay(800) // Simulate thinking time
    );
  }

  private generateConversationalResponse(input: string): Observable<Message> {
    const lowerInput = input.toLowerCase();
    let content = '';
    let components: GenerativeComponent[] = [];

    // Handle special commands that can interrupt the flow
    if (lowerInput.includes('help') || lowerInput.includes('start over') || lowerInput.includes('restart')) {
      return this.resetConversation();
    }

    if (lowerInput.includes('show calculator') || lowerInput.includes('skip')) {
      return this.showFinalAnalysis();
    }

    // Process based on current conversation step
    switch (this.currentStep) {
      case ConversationStep.GREETING:
        return this.handleTestCasesInput(input);
      
      case ConversationStep.BUSINESS_INFO:
        return this.handleTestRunsInput(input);
      
      case ConversationStep.USAGE_PATTERNS:
        return this.handleEngineersInput(input);
      
      case ConversationStep.CONFIRMATION:
        return this.handleConfirmation(input);
      
      default:
        return this.showFinalAnalysis();
    }
  }

  private handleTestCasesInput(input: string): Observable<Message> {
    const extractedNumber = this.extractNumber(input);
    
    if (extractedNumber > 0) {
      this.collectedData.numberOfTestCases = extractedNumber;
      this.currentStep = ConversationStep.BUSINESS_INFO;
      
      const content = `Great! I've noted that you have **${extractedNumber.toLocaleString()} test cases**. ✅\n\nNext question:\n\n**How many times do you run your test suite per month?**\n\n💡 This includes CI/CD runs, manual executions, nightly builds, etc.`;
      
      return this.createResponse(content);
    } else {
      const content = `I didn't catch a specific number there. Could you please tell me the number of test cases in your suite?\n\nFor example:\n• "We have 150 test cases"\n• "About 200 tests"\n• "300"\n\n**How many test cases do you have?**`;
      
      return this.createResponse(content);
    }
  }

  private handleTestRunsInput(input: string): Observable<Message> {
    const extractedNumber = this.extractNumber(input);
    
    if (extractedNumber > 0) {
      this.collectedData.testRunsPerMonth = extractedNumber;
      this.currentStep = ConversationStep.USAGE_PATTERNS;
      
      const content = `Perfect! You run your tests **${extractedNumber.toLocaleString()} times per month**. ✅\n\nFinal question:\n\n**How many engineers are on your team?**\n\n💡 This includes developers, QA engineers, and anyone who works with your testing framework.`;
      
      return this.createResponse(content);
    } else {
      const content = `I need the number of test runs per month. Could you clarify?\n\nFor example:\n• "We run tests 50 times per month"\n• "About 30 runs monthly"\n• "75"\n\n**How many times do you run your tests per month?**`;
      
      return this.createResponse(content);
    }
  }

  private handleEngineersInput(input: string): Observable<Message> {
    const extractedNumber = this.extractNumber(input);
    
    if (extractedNumber > 0) {
      this.collectedData.numberOfEngineers = extractedNumber;
      this.currentStep = ConversationStep.CONFIRMATION;
      
      const content = `Excellent! Your team has **${extractedNumber.toLocaleString()} engineers**. ✅\n\nLet me summarize what I've collected:\n\n📊 **Your Testing Setup:**\n• **Test Cases**: ${this.collectedData.numberOfTestCases.toLocaleString()}\n• **Runs per Month**: ${this.collectedData.testRunsPerMonth.toLocaleString()}\n• **Team Size**: ${this.collectedData.numberOfEngineers.toLocaleString()} engineers\n\n**Is this information correct?** (Yes/No)\n\nIf yes, I'll generate your detailed cost analysis with an interactive calculator!`;
      
      return this.createResponse(content);
    } else {
      const content = `I need to know your team size. How many engineers work with your testing framework?\n\nFor example:\n• "We have 8 engineers"\n• "Team of 5 people"\n• "12"\n\n**How many engineers are on your team?**`;
      
      return this.createResponse(content);
    }
  }

  private handleConfirmation(input: string): Observable<Message> {
    const lowerInput = input.toLowerCase();
    
    if (lowerInput.includes('yes') || lowerInput.includes('correct') || lowerInput.includes('right') || lowerInput.includes('y')) {
      return this.showFinalAnalysis();
    } else if (lowerInput.includes('no') || lowerInput.includes('wrong') || lowerInput.includes('incorrect') || lowerInput.includes('n')) {
      return this.resetConversation();
    } else {
      const content = `Please confirm if the information is correct:\n\n📊 **Your Testing Setup:**\n• **Test Cases**: ${this.collectedData.numberOfTestCases.toLocaleString()}\n• **Runs per Month**: ${this.collectedData.testRunsPerMonth.toLocaleString()}\n• **Team Size**: ${this.collectedData.numberOfEngineers.toLocaleString()} engineers\n\n**Please answer "Yes" if correct, or "No" if you'd like to start over.**`;
      
      return this.createResponse(content);
    }
  }

  private showFinalAnalysis(): Observable<Message> {
    this.currentStep = ConversationStep.RESULTS;
    
    const totalActions = this.collectedData.numberOfTestCases * this.collectedData.testRunsPerMonth * 50;
    const monthlyCost = this.calculateMonthlyCost();
    const costPerEngineer = this.collectedData.numberOfEngineers > 0 ? monthlyCost / this.collectedData.numberOfEngineers : 0;
    
    const content = `🎉 **Analysis Complete!**\n\nBased on your testing setup, here's your cost breakdown:\n\n📈 **Monthly Totals:**\n• **Total Actions**: ${totalActions.toLocaleString()}\n• **Monthly Cost**: $${monthlyCost.toFixed(2)}\n• **Cost per Engineer**: $${costPerEngineer.toFixed(2)}\n\n**Below is your interactive calculator** where you can:\n• See detailed action breakdowns\n• Adjust parameters in real-time\n• Try different scenarios\n• Export results\n\n*Our assumptions: 50 actions/test, 10% AI actions, 0.05% AI extractions*`;
    
    const components = [this.createTestingCalculator(this.collectedData)];
    
    return this.createResponse(content, components);
  }

  private resetConversation(): Observable<Message> {
    this.currentStep = ConversationStep.GREETING;
    this.collectedData = {
      numberOfTestCases: 0,
      testRunsPerMonth: 0,
      numberOfEngineers: 0
    };
    
    const content = `Let's start over! 🔄\n\n**How many test cases do you have in your test suite?**\n\n💡 This includes all automated tests (unit, integration, e2e, etc.)`;
    
    return this.createResponse(content);
  }

  private calculateMonthlyCost(): number {
    const totalActions = this.collectedData.numberOfTestCases * this.collectedData.testRunsPerMonth * 50;
    const aiExtractions = Math.round(totalActions * 0.0005);
    const aiActions = Math.round(totalActions * 0.10);
    const cachedActions = totalActions - aiActions - aiExtractions;
    
    return (cachedActions * 0.0005) + (aiActions * 0.01) + (aiExtractions * 0.02);
  }

  private extractNumber(input: string): number {
    // Extract numbers from input, prioritizing larger numbers for test cases context
    const numbers = input.match(/\d+/g);
    if (numbers && numbers.length > 0) {
      // Return the first number found
      return parseInt(numbers[0], 10);
    }
    return 0;
  }

  private createResponse(content: string, components: GenerativeComponent[] = []): Observable<Message> {
    const response: Message = {
      id: this.generateId(),
      role: 'assistant',
      content,
      timestamp: new Date(),
      components
    };

    this.addMessage(response);
    this.isTypingSubject.next(false);
    
    return of(response);
  }

  private createTestingCalculator(initialData?: any): GenerativeComponent {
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

  private addMessage(message: Message): void {
    const currentMessages = this.messagesSubject.value;
    this.messagesSubject.next([...currentMessages, message]);
  }

  private generateId(): string {
    return Math.random().toString(36).substr(2, 9);
  }
}