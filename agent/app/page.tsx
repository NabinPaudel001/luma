'use client';

import { useState, useEffect } from 'react';
import { Thread, Message, ThreadListItem } from '@/lib/types';
import { ThreadList } from '@/components/ThreadList';
import { ChatWindow } from '@/components/ChatWindow';
import {
  getAllThreads,
  getThread,
  saveThread,
  createThread,
  deleteThread,
  addMessageToThread,
  getLatestThread,
} from '@/lib/storage';
import { generateAgentResponse, createMessageId } from '@/lib/agent';

export default function Home() {
  const [threads, setThreads] = useState<ThreadListItem[]>([]);
  const [activeThread, setActiveThread] = useState<Thread | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Load threads on mount
  useEffect(() => {
    const allThreads = getAllThreads();
    const threadItems: ThreadListItem[] = allThreads.map(t => ({
      id: t.id,
      title: t.title,
      updatedAt: t.updatedAt,
    }));
    setThreads(threadItems);

    // Load latest thread or create one
    const latest = getLatestThread();
    if (latest) {
      setActiveThread(latest);
    } else {
      const newThread = createThread('New Chat');
      saveThread(newThread);
      setActiveThread(newThread);
      setThreads([{
        id: newThread.id,
        title: newThread.title,
        updatedAt: newThread.updatedAt,
      }]);
    }
  }, []);

  const handleSelectThread = (id: string) => {
    const thread = getThread(id);
    if (thread) {
      setActiveThread(thread);
    }
  };

  const handleNewThread = () => {
    const newThread = createThread('New Chat');
    saveThread(newThread);
    setActiveThread(newThread);

    const threadItems: ThreadListItem[] = getAllThreads().map(t => ({
      id: t.id,
      title: t.title,
      updatedAt: t.updatedAt,
    }));
    setThreads(threadItems);
  };

  const handleDeleteThread = (id: string) => {
    deleteThread(id);
    
    const allThreads = getAllThreads();
    const threadItems: ThreadListItem[] = allThreads.map(t => ({
      id: t.id,
      title: t.title,
      updatedAt: t.updatedAt,
    }));
    setThreads(threadItems);

    if (activeThread?.id === id) {
      if (allThreads.length > 0) {
        setActiveThread(allThreads[0]);
      } else {
        const newThread = createThread('New Chat');
        saveThread(newThread);
        setActiveThread(newThread);
        setThreads([{
          id: newThread.id,
          title: newThread.title,
          updatedAt: newThread.updatedAt,
        }]);
      }
    }
  };

  const handleSendMessage = async (content: string) => {
    if (!activeThread || !content.trim()) return;

    setIsLoading(true);

    try {
      // Add user message
      const userMessage: Message = {
        id: createMessageId(),
        role: 'user',
        content,
        timestamp: Date.now(),
      };

      let updated = addMessageToThread(activeThread.id, userMessage);
      if (!updated) return;
      setActiveThread(updated);

      // Simulate agent thinking delay
      await new Promise(resolve => setTimeout(resolve, 500));

      // Generate and add agent response
      const agentResponse = generateAgentResponse(updated.messages, content);
      const assistantMessage: Message = {
        id: createMessageId(),
        role: 'assistant',
        content: agentResponse,
        timestamp: Date.now(),
      };

      updated = addMessageToThread(updated.id, assistantMessage);
      if (updated) {
        setActiveThread(updated);

        // Update thread list to show updated time
        const allThreads = getAllThreads();
        const threadItems: ThreadListItem[] = allThreads.map(t => ({
          id: t.id,
          title: t.title,
          updatedAt: t.updatedAt,
        }));
        setThreads(threadItems);
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex h-screen bg-white dark:bg-black">
      <ThreadList
        threads={threads}
        activeThreadId={activeThread?.id || null}
        onSelectThread={handleSelectThread}
        onNewThread={handleNewThread}
        onDeleteThread={handleDeleteThread}
      />

      {activeThread ? (
        <ChatWindow
          messages={activeThread.messages}
          onSendMessage={handleSendMessage}
          isLoading={isLoading}
          threadTitle={activeThread.title}
        />
      ) : (
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <p className="text-gray-500 dark:text-gray-400">Loading...</p>
          </div>
        </div>
      )}
    </div>
  );
}
