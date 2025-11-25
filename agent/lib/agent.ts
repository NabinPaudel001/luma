import { Message } from './types';

const CONTEXT_WINDOW = 6; // Consider last 6 messages for context

interface AgentContext {
  recentMessages: Message[];
  userMessage: string;
}

export function generateAgentResponse(messages: Message[], userMessage: string): string {
  const context: AgentContext = {
    recentMessages: messages.slice(-CONTEXT_WINDOW),
    userMessage,
  };

  // Extract conversation history for context
  const conversationHistory = context.recentMessages
    .filter(m => m.role === 'user')
    .map(m => `User: ${m.content}`)
    .join('\n');

  // Simple rule-based responses with memory awareness
  const lowerMessage = userMessage.toLowerCase();

  // Memory-aware responses - references previous context
  if (conversationHistory.length > 0) {
    if (lowerMessage.includes('remember') || lowerMessage.includes('earlier')) {
      const earlierUserMessages = context.recentMessages
        .filter(m => m.role === 'user')
        .slice(-3);
      
      if (earlierUserMessages.length > 1) {
        const previousTopic = earlierUserMessages[0].content;
        return `I remember we were discussing "${previousTopic.slice(0, 40)}..." earlier. How does that relate to your current question about "${userMessage.slice(0, 30)}..."?`;
      }
    }
  }

  // Greeting responses
  if (lowerMessage.match(/^(hi|hello|hey|greetings)/i)) {
    return "Hello! I'm an AI assistant with memory. I can help you with questions and remember our conversation history. What would you like to discuss?";
  }

  // Help responses
  if (lowerMessage.includes('help') || lowerMessage.includes('what can you do')) {
    return "I'm an AI assistant that can:\n• Answer questions on various topics\n• Remember our conversation history and context\n• Help with creative writing, analysis, and problem-solving\n• Maintain conversation threads for organized discussions\n\nFeel free to ask me anything!";
  }

  // Name/Identity responses
  if (lowerMessage.match(/who are you|what's your name/i)) {
    return "I'm Agent, an AI assistant with contextual memory. I remember our conversation history and use it to provide more relevant responses. What would you like to know?";
  }

  // Question about memory
  if (lowerMessage.includes('memory') || lowerMessage.includes('remember')) {
    const recentTopics = context.recentMessages
      .filter(m => m.role === 'user')
      .slice(-2)
      .map(m => `"${m.content.slice(0, 30)}..."`)
      .join(', ');
    
    if (recentTopics) {
      return `Yes, I remember our recent discussion! We talked about ${recentTopics}. I use the context of our conversation to provide better responses. How can I help you further?`;
    }
    
    return "I have memory of our entire conversation thread. I can reference what we discussed earlier and use that context to give you more relevant answers.";
  }

  // How questions
  if (lowerMessage.startsWith('how')) {
    const topic = userMessage.slice(4);
    return `That's a great question about ${topic}!\n\n1. First, let me understand what specific aspect interests you\n2. I can break down the process step by step\n3. I'll provide examples from our conversation context if relevant\n\nCould you give me more details about what you'd like to know?`;
  }

  // Why questions
  if (lowerMessage.startsWith('why')) {
    return `That's an excellent question! The answer depends on several factors:\n\n• Context: It helps to know what specific situation you're asking about\n• Perspective: Different viewpoints can explain the same thing\n• Detail level: I can explain this simply or dive into complexity\n\nBased on our conversation, I'm better positioned to give you a relevant answer. Tell me more?`;
  }

  // What questions
  if (lowerMessage.startsWith('what')) {
    const subject = userMessage.slice(5, 40);
    return `Great question about ${subject}!\n\nI can provide you with:\n• Definition and key concepts\n• Relevant examples\n• How it connects to our previous discussions\n• Practical applications\n\nWhat aspect would you like me to focus on?`;
  }

  // Can you / Can I questions
  if (lowerMessage.includes('can you') || lowerMessage.includes('can i')) {
    return `That's an interesting request! Here's what I think about that:\n\nBased on our conversation so far, I can help you by:\n• Providing detailed guidance\n• Breaking it down into steps\n• Offering alternatives if needed\n• Remembering context from our discussion\n\nWould you like me to proceed?`;
  }

  // General reflective response showing context memory
  const userMessageStart = userMessage.slice(0, 30);
  const responseOptions = [
    `That's an interesting point about "${userMessageStart}..." Let me share my thoughts on that. Based on our conversation, I notice you're interested in this topic. Could you elaborate?`,
    `I appreciate you bringing up "${userMessageStart}..." I've been following our discussion thread, and this connects well to what we talked about earlier. Tell me more?`,
    `Interesting! Regarding "${userMessageStart}..." - I'm connecting this to our recent conversation history. Can you give me more context?`,
    `Good question! "${userMessageStart}..." is something I can definitely help with. Since I remember our discussion, I can provide context-aware assistance.`,
    `I see what you're asking about. "${userMessageStart}..." ties into our ongoing conversation. Let me provide a thoughtful response.`,
  ];

  return responseOptions[Math.floor(Math.random() * responseOptions.length)];
}

export function createMessageId(): string {
  return Math.random().toString(36).slice(2);
}
