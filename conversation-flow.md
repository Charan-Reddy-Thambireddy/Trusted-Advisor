# Conversational Flow Documentation

The Enterprise Testing Cost Calculator now follows a step-by-step conversational approach to collect user information before showing the analysis.

## Conversation Steps

### 1. **Greeting** (Initial State)
- **Question**: "How many test cases do you have in your test suite?"
- **Expected Input**: Any number (e.g., "150", "We have 200 tests", "About 100")
- **Next Step**: Business Info (Test Runs)

### 2. **Business Info** (Test Runs Collection)
- **Question**: "How many times do you run your test suite per month?"
- **Expected Input**: Any number (e.g., "50", "We run 30 times", "About 40 runs")
- **Next Step**: Usage Patterns (Engineers)

### 3. **Usage Patterns** (Engineers Collection)
- **Question**: "How many engineers are on your team?"
- **Expected Input**: Any number (e.g., "8", "Team of 5", "12 developers")
- **Next Step**: Confirmation

### 4. **Confirmation** (Data Verification)
- **Shows**: Summary of collected data
- **Question**: "Is this information correct? (Yes/No)"
- **Expected Input**: "Yes", "No", "Correct", "Wrong", etc.
- **Next Step**: Results (if Yes) or Greeting (if No)

### 5. **Results** (Final Analysis)
- **Shows**: Cost summary and interactive calculator
- **Includes**: Total actions, monthly cost, cost per engineer
- **Features**: Interactive calculator with collected data pre-filled

## Special Commands

### Available Anytime:
- **"Help"** - Shows help information
- **"Start over"** / **"Restart"** - Resets conversation to beginning
- **"Show calculator"** / **"Skip"** - Jumps directly to analysis with current data

### Number Extraction:
- Extracts first number found in user input
- Works with various formats:
  - Plain numbers: "150"
  - Descriptive: "We have 200 test cases"
  - Approximate: "About 50 runs"
  - Contextual: "Team of 8 engineers"

## Quick Action Buttons

The chat interface provides helpful quick action buttons:
- **📝 Example: 150** - Provides example number input
- **✅ Yes** - Confirms information is correct
- **❌ No** - Indicates information needs correction
- **🧮 Skip to Calculator** - Bypasses conversation flow
- **❓ Help** - Shows help information
- **🔄 Start Over** - Resets conversation

## User Experience Flow

1. **Welcome Message**: Explains the process and asks first question
2. **Progressive Collection**: Asks one question at a time
3. **Confirmation**: Summarizes all collected data
4. **Analysis**: Shows comprehensive cost breakdown with interactive calculator
5. **Interaction**: User can modify values in real-time calculator

## Error Handling

- **Invalid Input**: Asks for clarification with examples
- **Missing Numbers**: Prompts user to provide specific numbers
- **Ambiguous Confirmation**: Asks for clear Yes/No response
- **Conversation Reset**: Available anytime via commands

## Benefits

- **Guided Experience**: Users don't need to know what information is needed upfront
- **Progressive Disclosure**: Information is collected step-by-step
- **Validation**: Confirms data before analysis
- **Flexibility**: Allows skipping or restarting at any time
- **Context**: Provides examples and help when needed