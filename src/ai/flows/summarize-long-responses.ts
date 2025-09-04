// Summarize Long Responses Flow
'use server';

/**
 * @fileOverview Summarizes long responses from the Gemini API.
 *
 * - summarizeLongResponse - A function that summarizes the input text.
 * - SummarizeLongResponseInput - The input type for the summarizeLongResponse function.
 * - SummarizeLongResponseOutput - The return type for the summarizeLongResponse function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SummarizeLongResponseInputSchema = z.object({
  text: z
    .string()
    .describe('The long text to summarize.'),
});

export type SummarizeLongResponseInput = z.infer<typeof SummarizeLongResponseInputSchema>;

const SummarizeLongResponseOutputSchema = z.object({
  summary: z.string().describe('The summarized text.'),
});

export type SummarizeLongResponseOutput = z.infer<typeof SummarizeLongResponseOutputSchema>;

export async function summarizeLongResponse(input: SummarizeLongResponseInput): Promise<SummarizeLongResponseOutput> {
  return summarizeLongResponseFlow(input);
}

const summarizeLongResponsePrompt = ai.definePrompt({
  name: 'summarizeLongResponsePrompt',
  input: {schema: SummarizeLongResponseInputSchema},
  output: {schema: SummarizeLongResponseOutputSchema},
  prompt: `Summarize the following text:

{{{text}}}`,
});

const summarizeLongResponseFlow = ai.defineFlow(
  {
    name: 'summarizeLongResponseFlow',
    inputSchema: SummarizeLongResponseInputSchema,
    outputSchema: SummarizeLongResponseOutputSchema,
  },
  async input => {
    const {output} = await summarizeLongResponsePrompt(input);
    return output!;
  }
);
