'use client';

import { ThreadListItem } from '@/lib/types';
import { useState } from 'react';

interface ThreadListProps {
  threads: ThreadListItem[];
  activeThreadId: string | null;
  onSelectThread: (id: string) => void;
  onNewThread: () => void;
  onDeleteThread: (id: string) => void;
}

export function ThreadList({
  threads,
  activeThreadId,
  onSelectThread,
  onNewThread,
  onDeleteThread,
}: ThreadListProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  return (
    <aside className="w-64 bg-gray-50 dark:bg-gray-900 border-r border-gray-200 dark:border-gray-700 flex flex-col h-screen">
      <button
        onClick={onNewThread}
        className="m-4 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors font-medium text-sm w-full"
      >
        + New Chat
      </button>

      <div className="flex-1 overflow-y-auto px-2">
        {threads.length === 0 ? (
          <div className="text-center text-gray-500 dark:text-gray-400 text-sm py-8">
            No conversations yet. Start a new chat!
          </div>
        ) : (
          <div className="space-y-2">
            {threads.map((thread) => (
              <div
                key={thread.id}
                onMouseEnter={() => setHoveredId(thread.id)}
                onMouseLeave={() => setHoveredId(null)}
                className={`group relative p-3 rounded-lg cursor-pointer transition-colors ${
                  activeThreadId === thread.id
                    ? 'bg-blue-100 dark:bg-blue-900'
                    : 'hover:bg-gray-200 dark:hover:bg-gray-800'
                }`}
                onClick={() => onSelectThread(thread.id)}
              >
                <p className="text-sm font-medium text-gray-900 dark:text-white truncate pr-8">
                  {thread.title}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  {new Date(thread.updatedAt).toLocaleDateString()}
                </p>

                {(hoveredId === thread.id || activeThreadId === thread.id) && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteThread(thread.id);
                    }}
                    className="absolute top-1/2 right-2 -translate-y-1/2 p-1 rounded hover:bg-red-500 hover:text-white text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity"
                    title="Delete conversation"
                  >
                    ✕
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="border-t border-gray-200 dark:border-gray-700 p-4 text-xs text-gray-500 dark:text-gray-400 text-center">
        Agent Chat • With Memory
      </div>
    </aside>
  );
}
