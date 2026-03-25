export interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: Date;
}

export interface Conversation {
  id: string;
  messages: Message[];
  createdAt: Date;
}

export interface Lead {
  id?: string;
  name: string;
  email: string;
  phone?: string;
  company?: string;
  serviceInterest?: 'software' | 'data' | 'ai' | 'multiple';
  message?: string;
  budget?: string;
  timeline?: string;
}

export interface LocationData {
  country: string;
  countryCode: string;
  city: string;
  currency: string;
  language: string;
  timezone: string;
}

export interface Service {
  id: string;
  title: string;
  description: string;
  color: string;
  icon: string;
  href: string;
}