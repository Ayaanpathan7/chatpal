import { config } from 'dotenv';
config();

import '@/ai/flows/summarize-long-responses.ts';
import '@/ai/flows/suggest-follow-up-questions.ts';