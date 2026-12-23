import type { ChatAnswers, LeadScore } from './types';

/**
 * Simple, explainable lead score (prototype rules — tune with the client):
 *   timeline: now 30 · within 3 months 20 · 3–6 months 10 · exploring 0
 *   outcome:  book a viewing 30 · request a call 20 · talk to agent 10
 *   answered every question 20 · gave a budget (not flexible) 10 · matches found 10
 *   ≥70 hot · ≥40 warm · otherwise cold
 */
export function scoreLead(a: ChatAnswers, questionsComplete: boolean): { score: LeadScore; points: number } {
  let points = 0;
  if (a.timelineId === 'now') points += 30;
  else if (a.timelineId === 'within-3m') points += 20;
  else if (a.timelineId === '3-6m') points += 10;
  if (a.outcome === 'viewing') points += 30;
  else if (a.outcome === 'call') points += 20;
  else if (a.outcome === 'agent') points += 10;
  if (questionsComplete) points += 20;
  if (a.budgetId && a.budgetId !== 'flexible') points += 10;
  if (a.matchedPropertyIds && a.matchedPropertyIds.length > 0) points += 10;
  return { score: points >= 70 ? 'hot' : points >= 40 ? 'warm' : 'cold', points };
}
