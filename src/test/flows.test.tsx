import { describe, it, expect } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { App } from '../app/App';
import { DemoProvider } from '../app/DemoProvider';
import { seedState } from '../infrastructure/seed';
import { LocalDemoRepository } from '../infrastructure/localRepository';
import { createLead } from '../features/leads/domain';
import { acceptOffer } from '../features/offers/application';
import { validateContent } from '../features/content/domain';
import type { DemoState, DemoRepository } from '../shared/model';
function setup(path = '/admin') {
  let saved: DemoState | null = null;
  const repository: DemoRepository = {
    load: () => saved,
    save: (s) => {
      saved = s;
      return true;
    },
    clear: () => {
      saved = null;
    },
  };
  const user = userEvent.setup();
  render(
    <MemoryRouter initialEntries={[path]}>
      <DemoProvider repository={repository}>
        <App />
      </DemoProvider>
    </MemoryRouter>,
  );
  return { user, getState: () => saved! };
}
describe('Domain and storage boundaries', () => {
  it('rejects incomplete leads and invalid emails', () => {
    expect(() =>
      createLead({ name: ' ', phone: '123', city: '', email: 'bad', service: 'Solar' }),
    ).toThrow();
    expect(() =>
      createLead({
        name: 'Demo',
        phone: '0700000000',
        city: 'Brașov',
        email: 'bad',
        service: 'Solar',
      }),
    ).toThrow('email');
  });
  it('acceptance creates a single job and updates the customer atomically', () => {
    const before = seedState();
    const after = acceptOffer(before, 'OF-001', 'job-new');
    expect(after.jobs).toHaveLength(before.jobs.length + 1);
    expect(after.leads.find((l) => l.id === 'l3')?.stage).toBe('Câștigat');
    expect(after.leads.find((l) => l.id === 'l3')?.value).toBe(38500);
    expect(acceptOffer(after, 'OF-001', 'duplicate')).toBe(after);
    expect(before.offers[0].status).toBe('Trimisă');
  });
  it('does not accept a draft', () => {
    const before = seedState();
    before.offers[0].status = 'Ciornă';
    expect(acceptOffer(before, 'OF-001', 'j')).toBe(before);
  });
  it('rejects empty published content', () => {
    expect(() => validateContent({ ...seedState().content, headline: ' ' })).toThrow();
  });
  it('recovers from malformed storage and persists a valid state', () => {
    const repo = new LocalDemoRepository();
    localStorage.setItem('helio-demo-v1', '{bad');
    expect(repo.load()).toBeNull();
    repo.save(seedState());
    expect(repo.load()?.leads).toHaveLength(8);
    repo.clear();
    expect(repo.load()).toBeNull();
  });
});
describe('User interface workflows', () => {
  it('captures a website request and exposes it in the CRM', async () => {
    const { user, getState } = setup('/demo');
    await user.type(screen.getByLabelText('Nume'), 'Client Demo');
    await user.type(screen.getByLabelText('Telefon'), '0700000000');
    await user.type(screen.getByLabelText('Localitate'), 'Brașov');
    await user.click(screen.getByRole('checkbox'));
    await user.click(screen.getByRole('button', { name: 'Solicită o evaluare demo' }));
    expect(screen.getByRole('heading', { name: 'Cererea ta este în demo.' })).toBeInTheDocument();
    await user.click(screen.getByRole('link', { name: /Vezi cererea în CRM/ }));
    expect(screen.getByRole('button', { name: /Client Demo/ })).toBeInTheDocument();
    expect(getState().leads[0].source).toBe('Website');
  });
  it('filters requests, edits a stage and retains a note', async () => {
    const { user, getState } = setup('/admin/leads');
    await user.type(screen.getByRole('textbox', { name: 'Caută cereri' }), 'Elena');
    expect(screen.queryByRole('button', { name: /Andrei Popescu/ })).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Elena Ionescu/ }));
    await user.selectOptions(screen.getByLabelText('Stadiu'), 'Ofertă trimisă');
    await user.type(screen.getByLabelText('Adaugă o notiță'), 'Vizită confirmată.');
    await user.click(screen.getByRole('button', { name: 'Salvează notița' }));
    expect(getState().leads.find((l) => l.id === 'l2')?.notes).toContain('Vizită confirmată.');
    expect(getState().leads.find((l) => l.id === 'l2')?.stage).toBe('Ofertă trimisă');
  });
  it('shows an empty state for a search with no matches', async () => {
    const { user } = setup('/admin/leads');
    await user.type(screen.getByLabelText('Caută cereri'), 'impossiblezz');
    expect(screen.getByText(/Nicio cerere găsită/)).toBeInTheDocument();
  });
  it('simulates accepting an offer and creates an installation', async () => {
    const { user, getState } = setup('/admin/offers');
    await user.click(screen.getByRole('button', { name: /Mihai Dobre/ }));
    await user.click(screen.getByRole('button', { name: 'Simulează acceptarea' }));
    expect(getState().jobs.find((j) => j.leadId === 'l3')?.status).toBe('De planificat');
    expect(screen.getByText('Lucrare creată în Instalări')).toBeInTheDocument();
  });
  it('keeps CMS drafts separate until publishing', async () => {
    const { user, getState } = setup('/admin/cms');
    const title = screen.getByLabelText('Titlu principal');
    await user.clear(title);
    await user.type(title, 'Un titlu nou pentru demo.');
    expect(getState().content.headline).not.toBe('Un titlu nou pentru demo.');
    await user.click(screen.getByRole('button', { name: 'Publică modificările' }));
    expect(getState().content.headline).toBe('Un titlu nou pentru demo.');
    await user.click(screen.getByRole('link', { name: 'Vezi site-ul' }));
    expect(
      screen.getByRole('heading', { level: 1, name: 'Un titlu nou pentru demo.' }),
    ).toBeInTheDocument();
  });
  it('completes and reopens a task', async () => {
    const { user, getState } = setup('/admin/calendar');
    await user.click(
      screen.getByRole('button', { name: 'Finalizează: Discuție inițială cu Andrei' }),
    );
    expect(getState().tasks[0].done).toBe(true);
    await user.click(screen.getByRole('button', { name: 'Finalizate' }));
    await user.click(
      screen.getByRole('button', { name: 'Redeschide: Discuție inițială cu Andrei' }),
    );
    expect(getState().tasks[0].done).toBe(false);
  });
  it('requires completed checklist before finishing an installation', async () => {
    const { user, getState } = setup('/admin/jobs');
    await user.click(screen.getByRole('button', { name: /Atelier Verde/ }));
    await user.selectOptions(screen.getByLabelText('Stadiul lucrării'), 'Finalizată');
    expect(getState().jobs[0].status).toBe('Programată');
    expect(screen.getByRole('status')).toHaveTextContent('Bifează toate etapele');
  });
  it('requires confirmation before resetting local changes', async () => {
    const { user, getState } = setup('/admin/cms');
    await user.clear(screen.getByLabelText('Titlu principal'));
    await user.type(screen.getByLabelText('Titlu principal'), 'Modificat');
    await user.click(screen.getByRole('button', { name: 'Resetează demo-ul' }));
    const dialog = screen.getByRole('dialog', { name: 'Resetezi demo-ul?' });
    await user.click(within(dialog).getByRole('button', { name: 'Anulează' }));
    expect(getState().draft.headline).toBe('Modificat');
    await user.click(screen.getByRole('button', { name: 'Resetează demo-ul' }));
    await user.click(screen.getByRole('button', { name: 'Resetează toate datele' }));
    expect(getState().draft.headline).toBe(seedState().draft.headline);
  });
});
