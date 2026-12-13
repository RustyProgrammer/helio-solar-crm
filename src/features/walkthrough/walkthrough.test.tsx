import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useDemo, DemoProvider } from '../../app/DemoProvider';
import { createWorkflows } from './catalog';
import { findTarget, delay } from './browserDriver';
import { seedState } from '../../infrastructure/seed';
import type { DemoState, DemoRepository } from '../../shared/model';

function Controls() {
  const d = useDemo();
  return (
    <>
      <button onClick={d.beginPresentation}>Start</button>
      <button
        onClick={() =>
          d.update((s) => ({ ...s, content: { ...s.content, headline: 'Temporary change' } }))
        }
      >
        Change
      </button>
      <button onClick={d.reset}>Reset</button>
      <button onClick={d.endPresentation}>Stop</button>
      <span>{d.state.content.headline}</span>
    </>
  );
}
describe('Guided presentation isolation', () => {
  it('never persists scripted edits or reset and restores the original data', async () => {
    const original = seedState();
    original.content.headline = 'My saved website';
    const saved: DemoState[] = [];
    const clear = vi.fn();
    const repository: DemoRepository = {
      load: () => structuredClone(original),
      save: (s) => {
        saved.push(structuredClone(s));
        return true;
      },
      clear,
    };
    const user = userEvent.setup();
    render(
      <DemoProvider repository={repository}>
        <Controls />
      </DemoProvider>,
    );
    await user.click(screen.getByText('Start'));
    await user.click(screen.getByText('Change'));
    expect(screen.getByText('Temporary change')).toBeInTheDocument();
    expect(saved.every((s) => s.content.headline === 'My saved website')).toBe(true);
    await user.click(screen.getByText('Reset'));
    expect(clear).not.toHaveBeenCalled();
    await user.click(screen.getByText('Start'));
    await user.click(screen.getByText('Change'));
    await user.click(screen.getByText('Stop'));
    expect(screen.getByText('My saved website')).toBeInTheDocument();
    expect(saved.at(-1)).toEqual(original);
  });
  it('resolves native labels without including select option text', () => {
    render(
      <div>
        <label>
          Client
          <select>
            <option>Ana Demo</option>
          </select>
        </label>
        <div data-tour-ui>
          <button>Client</button>
        </div>
      </div>,
    );
    expect(findTarget({ label: 'Client' })?.tagName).toBe('SELECT');
    expect(findTarget({ css: 'button', text: 'Client' })).toBeNull();
  });
  it('cancels pending work immediately when a presentation stops', async () => {
    const c = new AbortController();
    const pending = delay(10000, c.signal);
    c.abort();
    await expect(pending).rejects.toMatchObject({ name: 'AbortError' });
  });
  it('provides distinct, actionable coverage for all three product areas and the complete workflow', () => {
    const all = createWorkflows();
    expect(new Set(all.map((w) => w.id)).size).toBe(all.length);
    expect(all).toHaveLength(22);
    expect(new Set(all.map((w) => w.category))).toEqual(
      new Set(['Site', 'CRM', 'CMS', 'Flux complet', 'Asistent AI']),
    );
    expect(
      all.every(
        (w) =>
          w.steps.length > 0 &&
          w.steps.every((s) => s.title && s.explanation && (s.target.css || s.target.label)),
      ),
    ).toBe(true);
  });
});
