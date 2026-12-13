import type { DemoState } from '../../shared/model';
import type { ProposedAction } from './domain';

export const leadBaseline = (s: DemoState, id: string) =>
  JSON.stringify(s.leads.find((l) => l.id === id) ?? null);
export const draftBaseline = (s: DemoState) =>
  JSON.stringify([s.draft.headline, s.draft.description, s.draft.area]);

/** Validate against the latest data; never overwrite changes made after the preview. */
export function applyAssistantAction(
  state: DemoState,
  action: ProposedAction,
  operationId: string,
): DemoState {
  if (action.kind === 'task') {
    if (
      !state.leads.some((l) => l.id === action.leadId) ||
      leadBaseline(state, action.leadId) !== action.baseline
    )
      throw new Error('Fișa clientului s-a schimbat. Cere o propunere nouă înainte de confirmare.');
    if (
      state.tasks.some(
        (t) =>
          t.id === operationId ||
          (!t.done &&
            t.leadId === action.leadId &&
            t.title === action.title &&
            t.date === action.date),
      )
    )
      throw new Error('Această sarcină există deja în calendar. Nu am creat un duplicat.');
    return {
      ...state,
      tasks: [
        ...state.tasks,
        {
          id: operationId,
          leadId: action.leadId,
          title: action.title,
          date: action.date,
          done: false,
        },
      ],
    };
  }
  if (draftBaseline(state) !== action.baseline)
    throw new Error(
      'Ciorna CMS s-a schimbat. Cere o propunere nouă pentru a păstra ultimele modificări.',
    );
  return {
    ...state,
    draft: { ...state.draft, headline: action.headline, description: action.description },
  };
}
