'use client';

import { useState, useRef, useEffect, FormEvent } from 'react';
import { Send, Loader, Trash2, Zap, BrainCircuit, Bot } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { summarizeAction, suggestQuestionsAction } from '@/app/actions';
import { ChatMessage, type Message } from '@/components/chat-message';

const WELCOME_MESSAGE: Message = {
  id: 'welcome',
  role: 'assistant',
  content: "Hello! I'm Gemini ChatPal, your friendly AI assistant. How can I help you today?",
};

export function ChatLayout() {
  const [messages, setMessages] = useState<Message[]>([WELCOME_MESSAGE]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [suggestedQuestions, setSuggestedQuestions] = useState<string[]>([]);
  const { toast } = useToast();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textAreaRef = useRef<HTMLTextAreaElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };
  
  const adjustTextAreaHeight = () => {
    if (textAreaRef.current) {
      textAreaRef.current.style.height = 'auto';
      const scrollHeight = textAreaRef.current.scrollHeight;
      textAreaRef.current.style.height = `${scrollHeight}px`;
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);
  
  useEffect(() => {
    adjustTextAreaHeight();
  }, [input]);

  const handleSummarize = async (messageId: string, content: string) => {
    const result = await summarizeAction(content);
    if (result.success && result.summary) {
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === messageId ? { ...msg, content: `Summary:\n${result.summary}` } : msg
        )
      );
      toast({ title: 'Summary Ready', description: 'The long response has been summarized.' });
    } else {
      toast({ variant: 'destructive', title: 'Error', description: result.error });
    }
  };

  const handleSuggestQuestions = async (currentMessages: Message[]) => {
    const lastAssistantResponse = currentMessages.filter((m) => m.role === 'assistant').pop();
    if (!lastAssistantResponse) return;

    const conversationHistory = currentMessages
      .map((m) => `${m.role}: ${m.content}`)
      .join('\n');

    const result = await suggestQuestionsAction(conversationHistory, lastAssistantResponse.content);
    if (result.success && result.questions) {
      setSuggestedQuestions(result.questions);
    }
  };
  
  const handleFormSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage: Message = { id: Date.now().toString(), role: 'user', content: input.trim() };
    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setInput('');
    setIsLoading(true);
    setSuggestedQuestions([]);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: newMessages.map(m => ({...m, id: m.id.toString()})) }),
      });

      if (!response.ok || !response.body) {
        const errorBody = await response.text();
        throw new Error(response.statusText + ': ' + errorBody);
      }
      
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let assistantResponse = '';
      const assistantMessageId = (Date.now() + 1).toString();

      setMessages((prev) => [...prev, { id: assistantMessageId, role: 'assistant', content: '' }]);

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        
        assistantResponse += decoder.decode(value, { stream: true });
        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === assistantMessageId ? { ...msg, content: assistantResponse } : msg
          )
        );
      }
      
      const finalMessages = newMessages.concat([{ id: assistantMessageId, role: 'assistant', content: assistantResponse }]);
      if (assistantResponse) {
          await handleSuggestQuestions(finalMessages);
      }

    } catch (error: any) {
      console.error(error);
      toast({
        variant: 'destructive',
        title: 'An error occurred',
        description: error.message || 'Please try again later.',
      });
      setMessages(messages);
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleClearChat = () => {
    setMessages([WELCOME_MESSAGE]);
    setSuggestedQuestions([]);
  };

  const handleSuggestedQuestionClick = (question: string) => {
    setInput(question);
    textAreaRef.current?.focus();
  }

  return (
    <div className="flex flex-col h-screen bg-background">
      <header className="flex items-center justify-between p-4 border-b shadow-sm sticky top-0 bg-background/80 backdrop-blur-sm z-10">
        <div className="flex items-center gap-3">
          <BrainCircuit className="w-8 h-8 text-primary" />
          <h1 className="text-xl font-bold text-foreground">Gemini ChatPal</h1>
        </div>
        <Button variant="ghost" size="icon" onClick={handleClearChat} aria-label="Clear chat">
          <Trash2 className="w-5 h-5" />
        </Button>
      </header>

      <main className="flex-1 overflow-y-auto p-6">
        <div className="space-y-6">
          {messages.map((msg) => (
            <ChatMessage key={msg.id} message={msg} onSummarize={handleSummarize} />
          ))}
          {isLoading && (
            <div className="flex items-start gap-4 justify-start animate-in fade-in-0">
               <div className="w-8 h-8 flex-shrink-0 flex items-center justify-center rounded-full bg-accent text-accent-foreground">
                 <Bot className="w-5 h-5" />
               </div>
              <div className="max-w-xl w-full rounded-lg px-4 py-3 shadow-sm bg-card flex items-center gap-2">
                <Loader className="w-4 h-4 animate-spin text-muted-foreground" />
                <span className="text-sm text-muted-foreground">Gemini is thinking...</span>
              </div>
            </div>
          )}
        </div>
        <div ref={messagesEndRef} />
      </main>

      <footer className="p-4 bg-background/80 backdrop-blur-sm border-t sticky bottom-0">
        {suggestedQuestions.length > 0 && !isLoading && (
          <div className="mb-4 flex flex-wrap items-center gap-2 animate-in fade-in-0">
            <div className="flex items-center gap-2 text-sm font-medium text-foreground">
              <Zap size={16} className="text-accent" />
            </div>
            {suggestedQuestions.map((q, i) => (
              <Button key={i} variant="outline" size="sm" onClick={() => handleSuggestedQuestionClick(q)}>
                {q}
              </Button>
            ))}
          </div>
        )}
        <form onSubmit={handleFormSubmit} className="flex items-start gap-2">
          <Textarea
            ref={textAreaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask Gemini anything..."
            rows={1}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleFormSubmit(e as any);
              }
            }}
            className="flex-1 resize-none max-h-48"
          />
          <Button type="submit" disabled={isLoading || !input.trim()} size="icon" aria-label="Send message" className="h-10 w-10 flex-shrink-0">
            <Send className="w-5 h-5" />
          </Button>
        </form>
      </footer>
    </div>
  );
}
