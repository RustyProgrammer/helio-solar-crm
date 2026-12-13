import { useState, type FormEvent } from 'react';
import { Plus, MapPin, CalendarDays, Check, HardHat, ArrowUpRight } from 'lucide-react';
import { useDemo } from '../../app/DemoProvider';
import { Badge, Empty, Modal, PageHeading } from '../../shared/ui';
import { dateLabel, today } from '../../shared/model';
import { jobChecks, type Job } from './domain';
export function OperationsPage() {
  const { state, update, toast } = useDemo();
  const [selected, setSelected] = useState<string | null>(null);
  const job = state.jobs.find((j) => j.id === selected);
  const [filter, setFilter] = useState('Toate');
  const jobs = state.jobs.filter((j) => filter === 'Toate' || j.status === filter);
  const patch = (id: string, changes: Partial<Job>) =>
    update((s) => ({ ...s, jobs: s.jobs.map((j) => (j.id === id ? { ...j, ...changes } : j)) }));
  return (
    <>
      <PageHeading
        eyebrow="DIN PLAN, PE ACOPERIȘ"
        title="Fiecare lucrare, sub control."
        description="O echipă, un calendar și toate detaliile în același loc."
      />
      <div className="toolbar">
        <div className="filter-tabs">
          {['Toate', 'De planificat', 'Programată', 'În lucru', 'Finalizată'].map((f) => (
            <button key={f} className={f === filter ? 'active' : ''} onClick={() => setFilter(f)}>
              {f}
            </button>
          ))}
        </div>
      </div>
      <div className="jobs-grid">
        {jobs.map((j) => (
          <button key={j.id} className="job-card" onClick={() => setSelected(j.id)}>
            <div className="job-card-top">
              <span className="document-icon">
                <HardHat />
              </span>
              <Badge tone={j.status === 'De planificat' ? 'orange' : 'green'}>{j.status}</Badge>
            </div>
            <h2>{j.name}</h2>
            <p>
              <MapPin size={14} />
              {j.city} · {j.system}
            </p>
            <div className="job-meta">
              <span>
                <CalendarDays size={16} />
                {j.date ? dateLabel(j.date) : 'Fără dată stabilită'}
              </span>
              <span>{j.team}</span>
            </div>
            <div className="job-progress-label">
              <span>Pregătire & predare</span>
              <strong>
                {j.checks.filter(Boolean).length}/{jobChecks.length}
              </strong>
            </div>
            <div className="job-progress">
              {j.checks.map((c, i) => (
                <span key={i} className={c ? 'complete' : ''} />
              ))}
            </div>
            <span className="job-link">
              Deschide fișa lucrării <ArrowUpRight size={16} />
            </span>
          </button>
        ))}
      </div>
      {!jobs.length && (
        <Empty>Nicio lucrare în această etapă. Acceptă o ofertă pentru a crea o lucrare.</Empty>
      )}
      {job && (
        <Modal title={`Lucrare · ${job.name}`} onClose={() => setSelected(null)}>
          <p className="muted">
            {job.city} · {job.system}
          </p>
          <div className="form-grid">
            <label>
              Data instalării
              <input
                aria-label="Data instalării"
                type="date"
                value={job.date}
                onChange={(e) => patch(job.id, { date: e.target.value })}
              />
            </label>
            <label>
              Echipă
              <select value={job.team} onChange={(e) => patch(job.id, { team: e.target.value })}>
                <option>Neatribuită</option>
                <option>Echipa 01 · Alex & Vlad</option>
                <option>Echipa 02 · Radu & Dan</option>
              </select>
            </label>
          </div>
          <label>
            Stadiul lucrării
            <select
              value={job.status}
              onChange={(e) => {
                const status = e.target.value as Job['status'];
                if (status === 'Finalizată' && !job.checks.every(Boolean)) {
                  toast('Bifează toate etapele înainte de finalizarea lucrării.');
                  return;
                }
                if (status === 'Programată' && (!job.date || job.team === 'Neatribuită')) {
                  toast('Alege data și echipa înainte de programare.');
                  return;
                }
                patch(job.id, { status });
              }}
            >
              <option>De planificat</option>
              <option>Programată</option>
              <option>În lucru</option>
              <option>Finalizată</option>
            </select>
          </label>
          <h3 className="subheading">Pașii lucrării</h3>
          <div className="job-checklist">
            {jobChecks.map((text, i) => (
              <label key={text}>
                <input
                  type="checkbox"
                  checked={job.checks[i]}
                  onChange={(e) =>
                    patch(job.id, {
                      checks: job.checks.map((v, n) => (n === i ? e.target.checked : v)),
                      ...(job.status === 'Finalizată' && !e.target.checked
                        ? { status: 'În lucru' as const }
                        : {}),
                    })
                  }
                />
                <span>{text}</span>
              </label>
            ))}
          </div>
          <p className="field-hint">
            Listă demonstrativă, adaptabilă procesului firmei. Modificările se salvează automat.
          </p>
        </Modal>
      )}
    </>
  );
}
export function CalendarPage() {
  const { state, update } = useDemo();
  const [adding, setAdding] = useState(false);
  const [tab, setTab] = useState('Deschise');
  const [monthOffset, setMonthOffset] = useState(0);
  const date = new Date();
  date.setDate(1);
  date.setMonth(date.getMonth() + monthOffset);
  const year = date.getFullYear(),
    month = date.getMonth();
  const numDays = new Date(year, month + 1, 0).getDate();
  const start = (date.getDay() + 6) % 7;
  const [selectedDate, setSelectedDate] = useState('');
  const events = state.jobs.filter((j) => j.date);
  const visible = state.tasks
    .filter(
      (t) =>
        (tab === 'Toate' || (tab === 'Finalizate' ? t.done : !t.done)) &&
        (!selectedDate || t.date === selectedDate),
    )
    .sort((a, b) => a.date.localeCompare(b.date));
  function add(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    update((s) => ({
      ...s,
      tasks: [
        ...s.tasks,
        {
          id: crypto.randomUUID(),
          title: String(f.get('title')).trim(),
          date: String(f.get('date')),
          leadId: String(f.get('lead')),
          done: false,
        },
      ],
    }));
    setAdding(false);
  }
  return (
    <>
      <PageHeading
        eyebrow="UN LOC PENTRU FIECARE PAS"
        title="Ziua ta, bine organizată."
        description="Programări, instalări și lucrurile care trebuie duse mai departe."
      >
        <button className="button dark" onClick={() => setAdding(true)}>
          <Plus size={18} /> Sarcină nouă
        </button>
      </PageHeading>
      <div className="calendar-layout">
        <section className="panel calendar-panel">
          <div className="panel-title">
            <h2>{date.toLocaleDateString('ro-RO', { month: 'long', year: 'numeric' })}</h2>
            <div className="calendar-controls">
              <button
                className="icon-button"
                aria-label="Luna precedentă"
                onClick={() => setMonthOffset((n) => n - 1)}
              >
                ←
              </button>
              <button
                className="text-link"
                onClick={() => {
                  setMonthOffset(0);
                  setSelectedDate('');
                }}
              >
                Astăzi
              </button>
              <button
                className="icon-button"
                aria-label="Luna următoare"
                onClick={() => setMonthOffset((n) => n + 1)}
              >
                →
              </button>
            </div>
          </div>
          <div className="calendar-grid">
            {['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((d, i) => (
              <span className="weekday" key={i}>
                {d}
              </span>
            ))}
            {Array.from({ length: start }, (_, i) => (
              <span key={`empty${i}`} />
            ))}
            {Array.from({ length: numDays }, (_, i) => {
              const key = `${year}-${String(month + 1).padStart(2, '0')}-${String(i + 1).padStart(2, '0')}`;
              const js = events.filter((j) => j.date === key);
              const ts = state.tasks.filter((t) => t.date === key && !t.done);
              return (
                <button
                  key={key}
                  className={`calendar-day ${key === today() ? 'today' : ''} ${selectedDate === key ? 'selected' : ''}`}
                  onClick={() => setSelectedDate(selectedDate === key ? '' : key)}
                  aria-label={`${key}${js.length ? `, ${js.length} instalări` : ''}${ts.length ? `, ${ts.length} sarcini` : ''}`}
                >
                  <span>{i + 1}</span>
                  <div>
                    {js.map((j) => (
                      <i className="calendar-event" key={j.id} title={j.name} />
                    ))}
                    {ts.length > 0 && <i className="calendar-task" />}
                  </div>
                </button>
              );
            })}
          </div>
          <div className="calendar-legend">
            <span>
              <i className="calendar-event" /> Instalare
            </span>
            <span>
              <i className="calendar-task" /> Sarcină
            </span>
          </div>
          {selectedDate && (
            <div className="selected-day">
              <strong>{dateLabel(selectedDate)}</strong>
              {events
                .filter((j) => j.date === selectedDate)
                .map((j) => (
                  <p key={j.id}>
                    {j.name} · {j.team}
                  </p>
                ))}
              <button className="text-link" onClick={() => setSelectedDate('')}>
                Elimină filtrul de dată
              </button>
            </div>
          )}
        </section>
        <section className="panel">
          <div className="panel-title">
            <h2>Sarcini {selectedDate && `· ${dateLabel(selectedDate)}`}</h2>
            <Badge tone="gray">{visible.length}</Badge>
          </div>
          <div className="filter-tabs task-tabs">
            {['Deschise', 'Finalizate', 'Toate'].map((t) => (
              <button key={t} className={tab === t ? 'active' : ''} onClick={() => setTab(t)}>
                {t}
              </button>
            ))}
          </div>
          {visible.map((t) => (
            <div className={`task-row ${t.done ? 'done' : ''}`} key={t.id}>
              <button
                className={`task-check ${t.done ? 'checked' : ''}`}
                aria-label={`${t.done ? 'Redeschide' : 'Finalizează'}: ${t.title}`}
                onClick={() =>
                  update((s) => ({
                    ...s,
                    tasks: s.tasks.map((v) => (v.id === t.id ? { ...v, done: !v.done } : v)),
                  }))
                }
              >
                <Check size={14} />
              </button>
              <div>
                <strong>{t.title}</strong>
                <small>
                  {state.leads.find((l) => l.id === t.leadId)?.name || 'Activitate internă'} ·{' '}
                  {dateLabel(t.date)}
                </small>
              </div>
              {!t.done && t.date < today() && <Badge tone="orange">Întârziată</Badge>}
            </div>
          ))}
          {!visible.length && <Empty>Nicio sarcină pentru acest filtru.</Empty>}
        </section>
      </div>
      {adding && (
        <Modal title="Adaugă o sarcină" onClose={() => setAdding(false)}>
          <form onSubmit={add}>
            <label>
              Ce trebuie făcut?
              <input name="title" required maxLength={150} />
            </label>
            <label>
              Termen
              <input name="date" type="date" required defaultValue={selectedDate || today()} />
            </label>
            <label>
              Client asociat
              <select name="lead">
                <option value="">Activitate internă</option>
                {state.leads.map((l) => (
                  <option value={l.id} key={l.id}>
                    {l.name}
                  </option>
                ))}
              </select>
            </label>
            <button className="button dark">Salvează sarcina</button>
          </form>
        </Modal>
      )}
    </>
  );
}
