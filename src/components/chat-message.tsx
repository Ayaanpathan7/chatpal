'use client';

import { useState } from 'react';
import type { FC } from 'react';
import { Bot, User, Loader, TextSelect } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

const MarkdownContent: FC<{ content: string }> = ({ content }) => {
  const parts = content.split(/(\`\`\`[\s\S]*?\`\`\`)/g);

  return (
    <>
      {parts.map((part, index) => {
        if (part.startsWith('```') && part.endsWith('```')) {
          const codeBlock = part.slice(3, -3);
          const lines = codeBlock.split('\n');
          const lang = lines[0].trim();
          const codeContent = lines.slice(1).join('\n');
          
          return (
            <div key={index} className="my-2 bg-gray-800 text-white rounded-md overflow-hidden dark:bg-gray-900">
              <div className="px-4 py-1 bg-gray-700 text-xs text-gray-300 flex justify-between items-center dark:bg-gray-800">
                <span>{lang || 'code'}</span>
              </div>
              <pre className="p-4 text-sm overflow-x-auto">
                  <code>{codeContent}</code>
              </pre>
            </div>
          );
        }
        return <span key={index}>{part}</span>;
      })}
    </>
  );
};


export const ChatMessage: FC<{ message: Message; onSummarize: (id: string, content: string) => Promise<void> }> = ({ message, onSummarize }) => {
  const [isSummarizing, setIsSummarizing] = useState(false);

  const handleSummarize = async () => {
    setIsSummarizing(true);
    await onSummarize(message.id, message.content);
    setIsSummarizing(false);
  };
  
  const isLongResponse = message.role === 'assistant' && message.content.length > 500 && !message.content.startsWith('Summary:');

  return (
    <div
      className={cn(
        'flex items-start gap-4 animate-in fade-in-0',
        message.role === 'user' ? 'justify-end' : 'justify-start'
      )}
    >
      {message.role === 'assistant' && (
        <div className="w-8 h-8 rounded-full flex items-center justify-center bg-accent text-accent-foreground flex-shrink-0">
          <Bot className="w-5 h-5" />
        </div>
      )}
      <div className={cn(
          "max-w-2xl w-full rounded-lg px-4 py-3 shadow-sm",
          message.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-card'
      )}>
        <div className="whitespace-pre-wrap text-sm leading-relaxed">
           <MarkdownContent content={message.content} />
        </div>
        {isLongResponse && (
          <div className="mt-3 border-t pt-2 flex justify-end">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleSummarize}
              disabled={isSummarizing}
              className="text-xs h-auto py-1 px-2"
            >
              {isSummarizing ? (
                <>
                  <Loader className="w-3 h-3 mr-2 animate-spin" />
                  Summarizing...
                </>
              ) : (
                <>
                  <TextSelect className="w-3 h-3 mr-2" />
                  Summarize
                </>
              )}
            </Button>
          </div>
        )}
      </div>
      {message.role === 'user' && (
        <div className="w-8 h-8 rounded-full flex items-center justify-center bg-secondary text-secondary-foreground flex-shrink-0">
          <User className="w-5 h-5" />
        </div>
      )}
    </div>
  );
};
