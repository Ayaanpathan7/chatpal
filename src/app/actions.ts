'use server';

import { summarizeLongResponse } from '@/ai/flows/summarize-long-responses';
import { suggestFollowUpQuestions } from '@/ai/flows/suggest-follow-up-questions';

export async function summarizeAction(textToSummarize: string) {
  try {
    const result = await summarizeLongResponse({ text: textToSummarize });
    return { success: true, summary: result.summary };
  } catch (error) {
    console.error('Error in summarizeAction:', error);
    return { success: false, error: 'Failed to summarize text.' };
  }
}

export async function suggestQuestionsAction(
  conversationHistory: string,
  chatbotResponse: string
) {
  try {
    const result = await suggestFollowUpQuestions({
      conversationHistory,
      chatbotResponse,
    });
    return { success: true, questions: result.followUpQuestions };
  } catch (error) {
    console.error('Error in suggestQuestionsAction:', error);
    return { success: false, error: 'Failed to suggest questions.' };
  }
}
