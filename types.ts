
export interface User {
  username: string;
  password?: string; // Optional because we don't store it after login
}

export enum MessageSender {
  USER = 'user',
  AI = 'ai',
}

export interface ChatMessage {
  sender: MessageSender;
  text: string;
}

export interface UserProject {
  chatHistory: ChatMessage[];
}
