import { defineInstructions } from 'eve/instructions';
import { loadReadinessReviewerInstruction } from '../../lib/prompts.ts';

export const reviewerInstructions = defineInstructions({
  role: 'system',
  content: loadReadinessReviewerInstruction(),
});
export default reviewerInstructions;
