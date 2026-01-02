import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { FormData, FormField } from '../../types/generative-ui.types';

@Component({
  selector: 'app-generative-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="form-container">
      <form [formGroup]="form" (ngSubmit)="onSubmit()" class="dynamic-form">
        <div *ngFor="let field of data.fields" class="form-field">
          <label [for]="field.name" class="form-label">
            {{ field.label }}
            <span *ngIf="field.required" class="required">*</span>
          </label>
          
          <input 
            *ngIf="field.type === 'text' || field.type === 'email' || field.type === 'number'"
            [type]="field.type"
            [id]="field.name"
            [formControlName]="field.name"
            class="form-input"
            [placeholder]="'Enter ' + field.label.toLowerCase()"
          />
          
          <select 
            *ngIf="field.type === 'select'"
            [id]="field.name"
            [formControlName]="field.name"
            class="form-select"
          >
            <option value="">Select {{ field.label.toLowerCase() }}</option>
            <option *ngFor="let option of field.options" [value]="option">{{ option }}</option>
          </select>
          
          <textarea 
            *ngIf="field.type === 'textarea'"
            [id]="field.name"
            [formControlName]="field.name"
            class="form-textarea"
            [placeholder]="'Enter ' + field.label.toLowerCase()"
            rows="4"
          ></textarea>
          
          <div *ngIf="field.type === 'checkbox'" class="checkbox-container">
            <input 
              type="checkbox"
              [id]="field.name"
              [formControlName]="field.name"
              class="form-checkbox"
            />
            <label [for]="field.name" class="checkbox-label">{{ field.label }}</label>
          </div>
          
          <div *ngIf="form.get(field.name)?.invalid && form.get(field.name)?.touched" class="error-message">
            {{ field.label }} is required
          </div>
        </div>
        
        <button type="submit" [disabled]="form.invalid" class="submit-button">
          Submit
        </button>
      </form>
    </div>
  `,
  styles: [`
    .form-container {
      margin: 1rem 0;
      background: white;
      border-radius: 8px;
      padding: 1.5rem;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    }

    .dynamic-form {
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }

    .form-field {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }

    .form-label {
      font-weight: 600;
      color: #495057;
      font-size: 0.9rem;
    }

    .required {
      color: #dc3545;
    }

    .form-input,
    .form-select,
    .form-textarea {
      padding: 0.75rem;
      border: 1px solid #ced4da;
      border-radius: 4px;
      font-size: 1rem;
      transition: border-color 0.15s ease-in-out, box-shadow 0.15s ease-in-out;
    }

    .form-input:focus,
    .form-select:focus,
    .form-textarea:focus {
      outline: none;
      border-color: #007bff;
      box-shadow: 0 0 0 0.2rem rgba(0, 123, 255, 0.25);
    }

    .checkbox-container {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .form-checkbox {
      width: 1rem;
      height: 1rem;
    }

    .checkbox-label {
      margin: 0;
      font-weight: normal;
    }

    .error-message {
      color: #dc3545;
      font-size: 0.875rem;
    }

    .submit-button {
      padding: 0.75rem 1.5rem;
      background: #007bff;
      color: white;
      border: none;
      border-radius: 4px;
      font-size: 1rem;
      cursor: pointer;
      transition: background-color 0.15s ease-in-out;
      align-self: flex-start;
    }

    .submit-button:hover:not(:disabled) {
      background: #0056b3;
    }

    .submit-button:disabled {
      background: #6c757d;
      cursor: not-allowed;
    }
  `]
})
export class GenerativeFormComponent {
  @Input() data!: FormData;
  form!: FormGroup;

  constructor(private fb: FormBuilder) {}

  ngOnInit() {
    this.createForm();
  }

  private createForm() {
    const formControls: any = {};
    
    this.data.fields.forEach(field => {
      const validators = field.required ? [Validators.required] : [];
      if (field.type === 'email') {
        validators.push(Validators.email);
      }
      formControls[field.name] = [field.value || '', validators];
    });

    this.form = this.fb.group(formControls);
  }

  onSubmit() {
    if (this.form.valid) {
      console.log('Form submitted:', this.form.value);
      if (this.data.onSubmit) {
        this.data.onSubmit(this.form.value);
      }
    }
  }
}