import { Thread, Message } from './types';

const STORAGE_KEY = 'agent-chat-threads';

export function getAllThreads(): Thread[] {
  if (typeof window === 'undefined') return [];
  
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export function getThread(id: string): Thread | null {
  const threads = getAllThreads();
  return threads.find(t => t.id === id) || null;
}

export function saveThread(thread: Thread): void {
  if (typeof window === 'undefined') return;
  
  try {
    const threads = getAllThreads();
    const index = threads.findIndex(t => t.id === thread.id);
    
    if (index >= 0) {
      threads[index] = thread;
    } else {
      threads.push(thread);
    }
    
    localStorage.setItem(STORAGE_KEY, JSON.stringify(threads));
  } catch (error) {
    console.error('Failed to save thread:', error);
  }
}

export function createThread(title: string): Thread {
  return {
    id: Math.random().toString(36).slice(2),
    title,
    messages: [],
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };
}

export function deleteThread(id: string): void {
  if (typeof window === 'undefined') return;
  
  try {
    const threads = getAllThreads().filter(t => t.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(threads));
  } catch (error) {
    console.error('Failed to delete thread:', error);
  }
}

export function addMessageToThread(threadId: string, message: Message): Thread | null {
  const thread = getThread(threadId);
  if (!thread) return null;
  
  thread.messages.push(message);
  thread.updatedAt = Date.now();
  
  // Update thread title if this is the first message
  if (thread.messages.length === 1) {
    thread.title = message.content.slice(0, 50) + (message.content.length > 50 ? '...' : '');
  }
  
  saveThread(thread);
  return thread;
}

export function getLatestThread(): Thread | null {
  const threads = getAllThreads();
  if (threads.length === 0) return null;
  return threads.sort((a, b) => b.updatedAt - a.updatedAt)[0];
}
