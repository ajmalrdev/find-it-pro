import { Component } from '@angular/core';
export interface ChatMessage {
  fromUserId: string;
  toUserId: string;
  message: string;
  timestamp: Date;
}

@Component({
  selector: 'app-chat-comp',
  templateUrl: './chat-comp.component.html',
  styleUrl: './chat-comp.component.scss'
})
export class ChatCompComponent {

}
