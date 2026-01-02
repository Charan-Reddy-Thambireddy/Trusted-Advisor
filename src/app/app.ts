import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ChatInterfaceComponent } from './components/chat-interface/chat-interface.component';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  protected readonly title = signal('AI Agent with Generative UI');
}
