'use server';

/**
 * @fileOverview This file defines a Genkit flow for suggesting follow-up questions
 * based on the current conversation context and the chatbot's responses.
 *
 * @fileOverview This file defines a Genkit flow for suggesting follow-up questions.
 * - suggestFollowUpQuestions - A function that suggests follow-up questions based on the conversation.
 * - SuggestFollowUpQuestionsInput - The input type for the suggestFollowUpQuestions function.
 * - SuggestFollowUpQuestionsOutput - The return type for the suggestFollowUpQuestions function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestFollowUpQuestionsInputSchema = z.object({
  conversationHistory: z
    .string()
    .describe(
      'The complete history of the conversation between the user and the chatbot.'
    ),
  chatbotResponse: z.string().describe('The latest response from the chatbot.'),
});
export type SuggestFollowUpQuestionsInput = z.infer<
  typeof SuggestFollowUpQuestionsInputSchema
>;

const SuggestFollowUpQuestionsOutputSchema = z.object({
  followUpQuestions: z
    .array(z.string())
    .describe(
      'An array of suggested follow-up questions based on the conversation history and the chatbot response.'
    ),
});
export type SuggestFollowUpQuestionsOutput = z.infer<
  typeof SuggestFollowUpQuestionsOutputSchema
>;

export async function suggestFollowUpQuestions(
  input: SuggestFollowUpQuestionsInput
): Promise<SuggestFollowUpQuestionsOutput> {
  return suggestFollowUpQuestionsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestFollowUpQuestionsPrompt',
  input: {schema: SuggestFollowUpQuestionsInputSchema},
  output: {schema: SuggestFollowUpQuestionsOutputSchema},
  prompt: `You are an AI assistant designed to suggest follow-up questions for a chatbot conversation.

  Based on the following conversation history and the chatbot's latest response, suggest three relevant and engaging follow-up questions that the user might want to ask.

  Conversation History:
  {{conversationHistory}}

  Chatbot Response:
  {{chatbotResponse}}

  Follow-up Questions:
  `, // Removed JSON formatting and added direct instructions
});

const suggestFollowUpQuestionsFlow = ai.defineFlow(
  {
    name: 'suggestFollowUpQuestionsFlow',
    inputSchema: SuggestFollowUpQuestionsInputSchema,
    outputSchema: SuggestFollowUpQuestionsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
