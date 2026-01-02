import { Component, OnInit, ViewChild, ElementRef, AfterViewChecked } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Observable } from 'rxjs';

import { AIAgentService } from '../../services/ai-agent.service';
import { Message, GenerativeComponent } from '../../types/generative-ui.types';
import { EnterprisePricingCalculatorComponent } from '../enterprise-pricing-calculator/enterprise-pricing-calculator.component';

@Component({
  selector: 'app-chat-interface',
  standalone: true,
  imports: [
    CommonModule, 
    FormsModule,
    EnterprisePricingCalculatorComponent
  ],
  template: `
    <div class="chat-container">
      <div class="chat-header">
        <h1>Enterprise Testing Cost Calculator</h1>
        <p>Let's have a conversation to understand your testing needs!</p>
      </div>
      
      <div class="chat-messages" #messagesContainer>
        <div *ngFor="let message of messages$ | async" class="message" [ngClass]="'message-' + message.role">
          <div class="message-avatar">
            <span>{{ message.role === 'user' ? '👤' : '�'  }}</span>
          </div>
          <div class="message-content">
            <div class="message-text">{{ message.content }}</div>
            <div class="message-timestamp">{{ formatTime(message.timestamp) }}</div>
            
            <!-- Generative UI Components -->
            <div *ngIf="message.components && message.components.length > 0" class="generative-components">
              <div *ngFor="let component of message.components" class="component-wrapper">
                
                <app-enterprise-pricing-calculator
                  *ngIf="component.type === 'pricing-calculator'"
                  [data]="component.data">
                </app-enterprise-pricing-calculator>
                
              </div>
            </div>
          </div>
        </div>
        
        <!-- Typing indicator -->
        <div *ngIf="isTyping$ | async" class="message message-assistant">
          <div class="message-avatar">
            <span>�<</span>
          </div>
          <div class="message-content">
            <div class="typing-indicator">
              <span></span>
              <span></span>
              <span></span>
            </div>
          </div>
        </div>
      </div>
      
      <div class="chat-input">
        <div class="input-container">
          <input 
            type="text" 
            [(ngModel)]="currentMessage" 
            (keyup.enter)="sendMessage()"
            placeholder="Answer the questions to get your cost analysis..."
            class="message-input"
            [disabled]="(isTyping$ | async) || false"
          />
          <button 
            (click)="sendMessage()" 
            [disabled]="!currentMessage.trim() || (isTyping$ | async)"
            class="send-button"
          >
            Send
          </button>
        </div>
        
        <div class="quick-actions">
          <button (click)="sendQuickMessage('150')" class="quick-action">📝 Example: 150</button>
          <button (click)="sendQuickMessage('Yes')" class="quick-action">✅ Yes</button>
          <button (click)="sendQuickMessage('No')" class="quick-action">❌ No</button>
          <button (click)="sendQuickMessage('Show calculator')" class="quick-action">🧮 Skip to Calculator</button>
          <button (click)="sendQuickMessage('Help')" class="quick-action">❓ Help</button>
          <button (click)="sendQuickMessage('Start over')" class="quick-action">🔄 Start Over</button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .chat-container {
      display: flex;
      flex-direction: column;
      height: 100vh;
      max-width: 1200px;
      margin: 0 auto;
      background: #f8f9fa;
    }

    .chat-header {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      padding: 1.5rem;
      border-bottom: 1px solid #dee2e6;
      text-align: center;
      color: white;
    }

    .chat-header h1 {
      margin: 0 0 0.5rem 0;
      font-size: 1.75rem;
    }

    .chat-header p {
      margin: 0;
      opacity: 0.9;
      font-size: 1rem;
    }

    .chat-messages {
      flex: 1;
      overflow-y: auto;
      padding: 1rem;
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }

    .message {
      display: flex;
      gap: 1rem;
      max-width: 85%;
    }

    .message-user {
      align-self: flex-end;
      flex-direction: row-reverse;
    }

    .message-assistant {
      align-self: flex-start;
    }

    .message-avatar {
      width: 40px;
      height: 40px;
      border-radius: 50%;
      background: #667eea;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.2rem;
      flex-shrink: 0;
    }

    .message-user .message-avatar {
      background: #28a745;
    }

    .message-content {
      flex: 1;
      background: white;
      border-radius: 12px;
      padding: 1rem;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
    }

    .message-user .message-content {
      background: #667eea;
      color: white;
    }

    .message-text {
      margin-bottom: 0.5rem;
      line-height: 1.5;
      white-space: pre-line;
    }

    .message-timestamp {
      font-size: 0.75rem;
      opacity: 0.7;
    }

    .generative-components {
      margin-top: 1rem;
    }

    .component-wrapper {
      margin-bottom: 1rem;
    }

    .component-wrapper:last-child {
      margin-bottom: 0;
    }

    .typing-indicator {
      display: flex;
      gap: 4px;
      align-items: center;
    }

    .typing-indicator span {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: #667eea;
      animation: typing 1.4s infinite ease-in-out;
    }

    .typing-indicator span:nth-child(1) { animation-delay: -0.32s; }
    .typing-indicator span:nth-child(2) { animation-delay: -0.16s; }

    @keyframes typing {
      0%, 80%, 100% { transform: scale(0); }
      40% { transform: scale(1); }
    }

    .chat-input {
      background: white;
      padding: 1rem;
      border-top: 1px solid #dee2e6;
    }

    .input-container {
      display: flex;
      gap: 0.5rem;
      margin-bottom: 1rem;
    }

    .message-input {
      flex: 1;
      padding: 0.75rem;
      border: 1px solid #ced4da;
      border-radius: 8px;
      font-size: 1rem;
      outline: none;
    }

    .message-input:focus {
      border-color: #667eea;
      box-shadow: 0 0 0 0.2rem rgba(102, 126, 234, 0.25);
    }

    .send-button {
      padding: 0.75rem 1.5rem;
      background: #667eea;
      color: white;
      border: none;
      border-radius: 8px;
      cursor: pointer;
      font-size: 1rem;
      transition: background-color 0.15s ease-in-out;
    }

    .send-button:hover:not(:disabled) {
      background: #5a67d8;
    }

    .send-button:disabled {
      background: #6c757d;
      cursor: not-allowed;
    }

    .quick-actions {
      display: flex;
      gap: 0.5rem;
      flex-wrap: wrap;
      justify-content: center;
    }

    .quick-action {
      padding: 0.5rem 1rem;
      background: #f8f9fa;
      border: 1px solid #dee2e6;
      border-radius: 20px;
      cursor: pointer;
      font-size: 0.875rem;
      transition: all 0.15s ease-in-out;
    }

    .quick-action:hover {
      background: #e9ecef;
      border-color: #adb5bd;
      transform: translateY(-1px);
    }

    /* Responsive design */
    @media (max-width: 768px) {
      .message {
        max-width: 95%;
      }
      
      .quick-actions {
        justify-content: center;
      }
      
      .quick-action {
        font-size: 0.8rem;
        padding: 0.4rem 0.8rem;
      }
    }
  `]
})
export class ChatInterfaceComponent implements OnInit, AfterViewChecked {
  @ViewChild('messagesContainer') messagesContainer!: ElementRef;
  
  messages$: Observable<Message[]>;
  isTyping$: Observable<boolean>;
  currentMessage = '';

  constructor(private aiService: AIAgentService) {
    this.messages$ = this.aiService.messages$;
    this.isTyping$ = this.aiService.isTyping$;
  }

  ngOnInit() {
    // Component initialization
  }

  ngAfterViewChecked() {
    this.scrollToBottom();
  }

  sendMessage() {
    if (this.currentMessage.trim()) {
      this.aiService.sendMessage(this.currentMessage);
      this.currentMessage = '';
    }
  }

  sendQuickMessage(message: string) {
    this.aiService.sendMessage(message);
  }

  formatTime(date: Date): string {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  private scrollToBottom() {
    try {
      this.messagesContainer.nativeElement.scrollTop = this.messagesContainer.nativeElement.scrollHeight;
    } catch (err) {
      // Handle error silently
    }
  }
}