import { useState, type FormEvent } from 'react';
import {
  Plus,
  Search,
  LayoutList,
  Columns3,
  ArrowUpRight,
  Download,
  MapPin,
  Phone,
  Mail,
} from 'lucide-react';
import { useDemo } from '../../app/DemoProvider';
import { Badge, Empty, Modal, PageHeading } from '../../shared/ui';
import { money } from '../../shared/model';
import { stages, type Lead, type Stage } from './domain';
export function LeadsPage() {
  const { state, update, addLead, toast } = useDemo();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('Toate');
  const [view, setView] = useState('board');
  const [selected, setSelected] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState('');
  const [note, setNote] = useState('');
  const lead = state.leads.find((l) => l.id === selected);
  const filtered = state.leads.filter(
    (l) =>
      `${l.name} ${l.city} ${l.service}`
        .toLocaleLowerCase('ro')
        .includes(query.toLocaleLowerCase('ro')) &&
      (filter === 'Toate' || l.stage === filter),
  );
  const patch = (id: string, changes: Partial<Lead>) =>
    update((s) => ({ ...s, leads: s.leads.map((l) => (l.id === id ? { ...l, ...changes } : l)) }));
  function add(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    try {
      const l = addLead({
        name: String(f.get('name')),
        phone: String(f.get('phone')),
        email: String(f.get('email')),
        city: String(f.get('city')),
        service: String(f.get('service')),
      });
      patch(l.id, { source: 'Manual' });
      setAdding(false);
      setError('');
      toast('Cererea a fost adăugată.');
    } catch (e) {
      setError((e as Error).message);
    }
  }
  function download() {
    const esc = (s: unknown) =>
      '"' +
      String(s)
        .replace(/^[=+@-]/, "'$&")
        .replaceAll('"', '""') +
      '"';
    const csv =
      '\uFEFF' +
      [
        ['Nume', 'Localitate', 'Serviciu', 'Stadiu', 'Valoare RON'],
        ...filtered.map((l) => [l.name, l.city, l.service, l.stage, l.value]),
      ]
        .map((r) => r.map(esc).join(','))
        .join('\r\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'helio-cereri-demo.csv';
    a.click();
    URL.revokeObjectURL(url);
  }
  return (
    <>
      <PageHeading
        eyebrow="RELAȚII CARE DEVIN PROIECTE"
        title="Cereri & clienți"
        description="Fiecare conversație are un loc. Și un pas următor."
      >
        <button className="button dark" onClick={() => setAdding(true)}>
          <Plus size={18} /> Cerere nouă
        </button>
      </PageHeading>
      <div className="toolbar">
        <div className="search-field">
          <Search size={18} />
          <input
            aria-label="Caută cereri"
            placeholder="Caută nume, localitate, serviciu…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <select
          aria-label="Filtrează stadiul"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          <option>Toate</option>
          {stages.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <button className="icon-button" onClick={download} aria-label="Exportă cererile CSV">
          <Download size={18} />
        </button>
        <div className="view-switch">
          <button
            aria-label="Vizualizare panou"
            aria-pressed={view === 'board'}
            onClick={() => setView('board')}
          >
            <Columns3 size={18} />
          </button>
          <button
            aria-label="Vizualizare listă"
            aria-pressed={view === 'list'}
            onClick={() => setView('list')}
          >
            <LayoutList size={18} />
          </button>
        </div>
      </div>
      <div className="results-label">
        {filtered.length} cereri <span>· Date demonstrative</span>
      </div>
      {filtered.length === 0 ? (
        <Empty>Nicio cerere găsită. Încearcă altă căutare sau adaugă o cerere.</Empty>
      ) : view === 'board' ? (
        <div className="kanban">
          {stages
            .filter((s) => filter === 'Toate' || s === filter)
            .map((stage) => (
              <section className="kanban-column" key={stage}>
                <div className="column-title">
                  <span className={`stage-dot stage-${stages.indexOf(stage)}`} />
                  <strong>{stage}</strong>
                  <span>{filtered.filter((l) => l.stage === stage).length}</span>
                </div>
                <div className="column-value">
                  {money(
                    filtered.filter((l) => l.stage === stage).reduce((a, l) => a + l.value, 0),
                  )}
                </div>
                {filtered
                  .filter((l) => l.stage === stage)
                  .map((l) => (
                    <button
                      key={l.id}
                      className="lead-card"
                      onClick={() => {
                        setSelected(l.id);
                        setNote('');
                      }}
                    >
                      <span className="lead-card-top">
                        <span className="initials">
                          {l.name
                            .split(' ')
                            .slice(0, 2)
                            .map((s) => s[0])
                            .join('')}
                        </span>
                        <ArrowUpRight size={15} />
                      </span>
                      <strong>{l.name}</strong>
                      <span className="location">
                        <MapPin size={12} />
                        {l.city}
                      </span>
                      <span className="lead-service">{l.service}</span>
                      <span className="lead-card-bottom">
                        <b>{l.value ? money(l.value) : 'De estimat'}</b>
                        <span title={l.owner}>
                          {l.owner
                            .split(' ')
                            .map((s) => s[0])
                            .join('')}
                        </span>
                      </span>
                    </button>
                  ))}
                {!filtered.some((l) => l.stage === stage) && (
                  <p className="column-empty">Nicio cerere în această etapă.</p>
                )}
              </section>
            ))}
        </div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Client</th>
                <th>Soluție</th>
                <th>Stadiu</th>
                <th>Valoare estimată</th>
                <th>Responsabil</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((l) => (
                <tr key={l.id}>
                  <td>
                    <button
                      className="table-link"
                      onClick={() => {
                        setSelected(l.id);
                        setNote('');
                      }}
                    >
                      {l.name}
                    </button>
                    <small>{l.city}</small>
                  </td>
                  <td>{l.service}</td>
                  <td>
                    <Badge tone={l.stage === 'Pierdut' ? 'gray' : 'green'}>{l.stage}</Badge>
                  </td>
                  <td>{money(l.value)}</td>
                  <td>{l.owner}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {lead && (
        <Modal title={lead.name} onClose={() => setSelected(null)}>
          <div className="detail-contact">
            <span>
              <MapPin size={15} />
              {lead.city}
            </span>
            <span>
              <Phone size={15} />
              {lead.phone}
            </span>
            <span>
              <Mail size={15} />
              {lead.email || 'Fără email'}
            </span>
          </div>
          <div className="form-grid">
            <label>
              Stadiu
              <select
                value={lead.stage}
                onChange={(e) => patch(lead.id, { stage: e.target.value as Stage })}
              >
                {stages.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </label>
            <label>
              Responsabil
              <select
                value={lead.owner}
                onChange={(e) => patch(lead.id, { owner: e.target.value })}
              >
                <option>Alex Marin</option>
                <option>Diana Tudor</option>
              </select>
            </label>
            <label>
              Valoare estimată (RON)
              <input
                type="number"
                min="0"
                max="10000000"
                value={lead.value}
                onChange={(e) =>
                  patch(lead.id, { value: Math.max(0, Math.min(10000000, Number(e.target.value))) })
                }
              />
            </label>
            <label>
              Sursă
              <input readOnly value={lead.source} />
            </label>
          </div>
          <label>
            Următoarea acțiune
            <input
              maxLength={200}
              value={lead.nextAction}
              onChange={(e) => patch(lead.id, { nextAction: e.target.value })}
            />
          </label>
          <h3 className="subheading">Istoricul conversației</h3>
          <div className="notes-list">
            {lead.notes.map((n, i) => (
              <p key={i}>{n}</p>
            ))}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (note.trim()) {
                patch(lead.id, { notes: [...lead.notes, note.trim()] });
                setNote('');
              }
            }}
          >
            <label>
              Adaugă o notiță
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                required
                maxLength={1000}
                placeholder="Ce ați discutat?"
              />
            </label>
            <button className="button dark small">Salvează notița</button>
          </form>
          <p className="field-hint">Modificările fișei se salvează automat în acest browser.</p>
        </Modal>
      )}
      {adding && (
        <Modal
          title="Cerere nouă"
          onClose={() => {
            setAdding(false);
            setError('');
          }}
        >
          <form onSubmit={add}>
            <div className="form-grid">
              <label>
                Nume
                <input name="name" required maxLength={80} />
              </label>
              <label>
                Telefon
                <input name="phone" required type="tel" placeholder="0700000000" />
              </label>
              <label>
                Localitate
                <input name="city" required maxLength={80} />
              </label>
              <label>
                Email
                <input name="email" type="email" />
              </label>
            </div>
            <label>
              Serviciu
              <select name="service">
                <option>Sistem fotovoltaic</option>
                <option>Fotovoltaice + baterie</option>
                <option>Baterie de stocare</option>
                <option>Sistem comercial</option>
              </select>
            </label>
            {error && (
              <p role="alert" className="error">
                {error}
              </p>
            )}
            <p className="field-hint">Folosește doar date fictive pentru demonstrație.</p>
            <button className="button dark">Adaugă cererea</button>
          </form>
        </Modal>
      )}
    </>
  );
}
