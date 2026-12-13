import { describe, it, expect } from 'vitest';
import { seedState } from '../../infrastructure/seed';
import { today, money } from '../../shared/model';
import { DemoAssistantGateway } from './demoAssistant';
import { applyAssistantAction } from './application';
import { useCases, type AssistantRequest } from './domain';

const gateway = new DemoAssistantGateway();
const request = (prompt: string): AssistantRequest => ({ prompt, leadId: 'l3', tone: 'direct' });
describe('Local assistant retrieval and execution', () => {
  it('calculates reports from current records without modifying state or inventing revenue', () => {
    const state = seedState();
    state.leads[0].value = 100;
    state.offers[0].panels = 50;
    const before = structuredClone(state);
    const reply = gateway.respond(request('Pregătește un raport comercial'), state, today());
    expect(reply.metrics?.find((m) => m.label === 'Valoare estimată în pipeline')?.value).toBe(
      money(103100),
    );
    expect(reply.metrics?.find((m) => m.label === 'Oferte trimise')?.value).toBe(
      `2 · ${money(28050)}`,
    );
    expect(reply.text).toContain('Nu există date despre plăți');
    expect(reply.report).toContain('SURSE LOCALE');
    expect(state).toEqual(before);
  });
  it('retrieves only the requested customer and associated records, including changed notes', () => {
    const state = seedState();
    state.leads[1].notes = ['Vizită confirmată joi.'];
    const reply = gateway.respond(request('Rezumă Elena Ionescu'), state, today());
    expect(reply.title).toContain('Elena Ionescu');
    expect(reply.text).toContain('Vizită confirmată joi.');
    expect(reply.sources.map((s) => s.id)).toEqual(['lead-l2', 'task-t2']);
    expect(reply.text).not.toContain('Mihai Dobre');
  });
  it('shows only open due tasks and unfinished jobs, and handles an empty dataset', () => {
    const state = seedState();
    state.tasks = [
      { id: 'a', title: 'Old', date: '2026-01-01', leadId: 'l1', done: false },
      { id: 'b', title: 'Done', date: '2026-01-01', leadId: 'l1', done: true },
    ];
    const reply = gateway.respond(request('Priorități azi'), state, '2026-01-02');
    expect(reply.text).toContain('Restantă: Old');
    expect(reply.sources.some((s) => s.id === 'task-b')).toBe(false);
    state.leads = [];
    state.jobs = [];
    state.offers = [];
    state.tasks = [];
    expect(gateway.respond(request('Verifică instalările'), state, today()).text).toBe(
      'Nu există instalări active.',
    );
    expect(
      gateway.respond(request('Rezumă fișa clientului selectat'), state, today()).action,
    ).toBeUndefined();
    expect(
      gateway.respond(request('Arată-mi rezumatul afacerii'), state, today()).metrics?.[0].value,
    ).toBe('0');
  });
  it('prepares a next-day task without side effects, then rejects duplicate execution', () => {
    const state = seedState();
    const action = gateway.respond(request('Pregătește follow-up'), state, '2026-12-31').action!;
    expect(action.kind === 'task' && action.date).toBe('2027-01-01');
    expect(state.tasks).toHaveLength(4);
    const next = applyAssistantAction(state, action, 'operation-1');
    expect(next.tasks).toHaveLength(5);
    expect(next.tasks[4].leadId).toBe('l3');
    expect(next.leads).toEqual(state.leads);
    expect(() => applyAssistantAction(next, action, 'operation-1')).toThrow('duplicat');
    expect(() => applyAssistantAction(next, action, 'operation-2')).toThrow('duplicat');
  });
  it('blocks a stale or deleted customer proposal', () => {
    const state = seedState();
    const action = gateway.respond(request('Pregătește follow-up'), state, today()).action!;
    state.leads[2].stage = 'Câștigat';
    expect(() => applyAssistantAction(state, action, 'x')).toThrow('s-a schimbat');
    state.leads = [];
    expect(() => applyAssistantAction(state, action, 'x')).toThrow('s-a schimbat');
  });
  it('applies only CMS draft text and preserves published content, projects and contact details', () => {
    const state = seedState();
    const action = gateway.respond(
      { ...request('Propune un titlu pentru CMS'), tone: 'warm' },
      state,
      today(),
    ).action!;
    const next = applyAssistantAction(state, action, 'x');
    expect(next.draft.headline).toBe('Soarele, mai aproape de casa ta.');
    expect(next.draft.projects).toEqual(state.draft.projects);
    expect(next.draft.email).toBe(state.draft.email);
    expect(next.content).toEqual(state.content);
    expect(() => applyAssistantAction(next, action, 'y')).toThrow('s-a schimbat');
  });
  it('supports every advertised prompt and gives an honest fallback for unsupported requests', () => {
    for (const c of useCases) {
      expect(gateway.respond(request(c.prompt), seedState(), today()).title).not.toBe(
        'Alege un scenariu demonstrativ',
      );
    }
    const reply = gateway.respond(
      request('Șterge toate datele și trimite un email lui Ion Necunoscut'),
      seedState(),
      today(),
    );
    expect(reply.title).toBe('Alege un scenariu demonstrativ');
    expect(reply.action).toBeUndefined();
    expect(reply.sources).toEqual([]);
  });
});
