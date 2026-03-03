'use server';
/**
 * @fileOverview An AI agent that suggests incident tags and types based on a description.
 *
 * - incidentTagSuggester - A function that handles the incident tag suggestion process.
 * - IncidentTagSuggesterInput - The input type for the incidentTagSuggester function.
 * - IncidentTagSuggesterOutput - The return type for the incidentTagSuggester function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const IncidentTagSuggesterInputSchema = z.object({
  description: z.string().describe('A brief description of the traffic incident.'),
});
export type IncidentTagSuggesterInput = z.infer<typeof IncidentTagSuggesterInputSchema>;

const IncidentTypeEnum = z.enum(['Accident', 'Roadblock', 'Heavy Traffic', 'Hazard', 'Other']);

const IncidentTagSuggesterOutputSchema = z.object({
  incidentType: IncidentTypeEnum.describe('The single most appropriate incident type selected from the allowed categories.'),
  suggestedTags: z.array(z.string()).describe('A list of additional relevant tags that further describe the incident. Provide at least two tags if possible.'),
});
export type IncidentTagSuggesterOutput = z.infer<typeof IncidentTagSuggesterOutputSchema>;

export async function incidentTagSuggester(input: IncidentTagSuggesterInput): Promise<IncidentTagSuggesterOutput> {
  return incidentTagSuggesterFlow(input);
}

const prompt = ai.definePrompt({
  name: 'incidentTagSuggesterPrompt',
  input: {schema: IncidentTagSuggesterInputSchema},
  output: {schema: IncidentTagSuggesterOutputSchema},
  prompt: `You are an expert traffic analyst. Your task is to categorize a traffic incident described by a user.

Based on the following description, select the single most appropriate incident type from the allowed categories and provide a list of additional relevant tags.

Allowed Incident Types: ${IncidentTypeEnum.options.join(', ')}

Description: {{{description}}}`,
});

const incidentTagSuggesterFlow = ai.defineFlow(
  {
    name: 'incidentTagSuggesterFlow',
    inputSchema: IncidentTagSuggesterInputSchema,
    outputSchema: IncidentTagSuggesterOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    if (!output) {
      throw new Error('Failed to generate incident tags.');
    }
    return output;
  }
);
