import { ai } from '@/ai/genkit';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

const MessageSchema = z.object({
  role: z.enum(['user', 'assistant']),
  content: z.string(),
});

const ChatRequestSchema = z.object({
  messages: z.array(MessageSchema),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsedRequest = ChatRequestSchema.safeParse(body);

    if (!parsedRequest.success) {
      return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
    }

    const { messages } = parsedRequest.data;
    const filteredMessages = messages.filter(m => m.id !== 'welcome');

    const history = filteredMessages.slice(0, -1).map(({ role, content }) => ({
      role: role === 'assistant' ? ('model' as const) : ('user' as const),
      content: [{ text: content }],
    }));

    const currentPrompt = filteredMessages[filteredMessages.length - 1];
    if (!currentPrompt || currentPrompt.role !== 'user') {
      return NextResponse.json({ error: 'Last message must be from user' }, { status: 400 });
    }

    const model = ai.getModel('googleai/gemini-2.5-flash');

    const result = await model.generate({
      prompt: currentPrompt.content,
      history,
      config: {
        temperature: 0.7,
      },
      stream: true,
    });
    
    const transformStream = new TransformStream({
      transform(chunk, controller) {
        try {
          const text = chunk.text();
          if (text) {
            controller.enqueue(text);
          }
        } catch (err) {
            // Ignore any errors from text()
        }
      },
    });

    return new Response(result.stream.pipeThrough(transformStream), {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
      },
    });

  } catch (e: any) {
    console.error('Chat API Error:', e);
    return NextResponse.json({ error: e.message || 'An unknown error occurred' }, { status: 500 });
  }
}
