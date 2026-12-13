import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  Users,
  FileText,
  HardHat,
  Wallet,
  Sun,
  ArrowRight,
  Check,
} from 'lucide-react';
import { useDemo } from '../../app/DemoProvider';
import { Badge, PageHeading, Empty } from '../../shared/ui';
import { money, today, dateLabel } from '../../shared/model';
import { offerTotal } from '../offers/domain';
export function DashboardPage() {
  const { state, update } = useDemo();
  const pending = state.tasks.filter((t) => !t.done);
  const metrics = [
    {
      title: 'Cereri deschise',
      value: state.leads.filter((l) => !['Câștigat', 'Pierdut'].includes(l.stage)).length,
      detail: 'conversații în desfășurare',
      icon: Users,
      to: '/admin/leads',
    },
    {
      title: 'Oferte în așteptare',
      value: state.offers.filter((o) => o.status === 'Trimisă').length,
      detail:
        money(
          state.offers.filter((o) => o.status === 'Trimisă').reduce((s, o) => s + offerTotal(o), 0),
        ) + ' · valoare ofertată',
      icon: FileText,
      to: '/admin/offers',
    },
    {
      title: 'Lucrări active',
      value: state.jobs.filter((j) => j.status !== 'Finalizată').length,
      detail: 'de la planificare la predare',
      icon: HardHat,
      to: '/admin/jobs',
    },
    {
      title: 'Valoare contractată',
      value: money(
        state.leads.filter((l) => l.stage === 'Câștigat').reduce((s, l) => s + l.value, 0),
      ),
      detail: 'exemplu demo · nu încasări',
      icon: Wallet,
      to: '/admin/offers',
    },
  ];
  return (
    <>
      <PageHeading
        eyebrow={new Date()
          .toLocaleDateString('ro-RO', {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
            year: 'numeric',
          })
          .toUpperCase()}
        title="O zi bună începe cu claritate."
        description="Bună, Alex. Iată ce se întâmplă în echipa ta."
      >
        <Link className="button dark" to="/admin/leads">
          Vezi cererile <ArrowUpRight size={18} />
        </Link>
      </PageHeading>
      <div className="dashboard-banner">
        <div className="banner-sun">
          <Sun size={36} strokeWidth={1.3} />
        </div>
        <div>
          <strong>Mai puțin de căutat. Mai mult de construit.</strong>
          <p>
            Ai {pending.filter((t) => t.date <= today()).length} acțiuni care merită atenția ta
            astăzi.
          </p>
        </div>
        <Link to="/admin/calendar">
          Organizează ziua <ArrowRight size={17} />
        </Link>
      </div>
      <div className="metric-grid">
        {metrics.map((m) => (
          <Link className="metric-card" to={m.to} key={m.title}>
            <div>
              <span>{m.title}</span>
              <m.icon size={19} />
            </div>
            <strong>{m.value}</strong>
            <small>{m.detail}</small>
          </Link>
        ))}
      </div>
      <div className="dashboard-columns">
        <section className="panel">
          <div className="panel-title">
            <div>
              <h2>De făcut, cu prioritate</h2>
              <p>Următorul pas face diferența.</p>
            </div>
            <Badge tone="orange">{pending.length} deschise</Badge>
          </div>
          {pending.length ? (
            pending
              .slice()
              .sort((a, b) => a.date.localeCompare(b.date))
              .slice(0, 5)
              .map((t) => (
                <div className="task-row" key={t.id}>
                  <button
                    className="task-check"
                    aria-label={`Finalizează: ${t.title}`}
                    onClick={() =>
                      update((s) => ({
                        ...s,
                        tasks: s.tasks.map((x) => (x.id === t.id ? { ...x, done: true } : x)),
                      }))
                    }
                  >
                    <Check size={14} />
                  </button>
                  <div>
                    <strong>{t.title}</strong>
                    <small>
                      {state.leads.find((l) => l.id === t.leadId)?.city || 'Echipa Helio'}
                    </small>
                  </div>
                  <Badge tone={t.date < today() ? 'orange' : 'gray'}>
                    {t.date < today()
                      ? 'Întârziată'
                      : t.date === today()
                        ? 'Astăzi'
                        : dateLabel(t.date)}
                  </Badge>
                </div>
              ))
          ) : (
            <Empty>Totul este la zi. Ai bifat toate sarcinile.</Empty>
          )}
          <Link className="panel-footer" to="/admin/calendar">
            Toate sarcinile <ArrowRight size={15} />
          </Link>
        </section>
        <section className="panel">
          <div className="panel-title">
            <div>
              <h2>De la cerere la proiect</h2>
              <p>Distribuția cererilor din demo.</p>
            </div>
            <ArrowUpRight size={18} />
          </div>
          <div className="funnel">
            {['Nou', 'Contactat', 'Evaluare', 'Ofertă trimisă', 'Câștigat'].map((stage, i) => {
              const count = state.leads.filter((l) => l.stage === stage).length;
              return (
                <div key={stage}>
                  <div>
                    <span>
                      <i className={`stage-dot stage-${i}`} />
                      {stage}
                    </span>
                    <strong>{count}</strong>
                  </div>
                  <div className="bar-track">
                    <div style={{ width: `${(count / state.leads.length) * 100}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
          <Link className="panel-footer" to="/admin/leads">
            Deschide panoul de cereri <ArrowRight size={15} />
          </Link>
        </section>
      </div>
      <section className="panel upcoming">
        <div className="panel-title">
          <div>
            <h2>Pe teren, în curând</h2>
            <p>Lucrări planificate și în desfășurare.</p>
          </div>
          <Link className="text-link" to="/admin/jobs">
            Vezi instalările <ArrowUpRight size={16} />
          </Link>
        </div>
        <div className="install-preview">
          {state.jobs
            .filter((j) => j.status !== 'Finalizată')
            .slice(0, 3)
            .map((j) => (
              <Link to="/admin/jobs" className="install-preview-card" key={j.id}>
                <div className="date-tile">
                  {j.date ? (
                    <>
                      <strong>{new Date(j.date + 'T12:00:00').getDate()}</strong>
                      <span>
                        {new Date(j.date + 'T12:00:00').toLocaleDateString('ro', {
                          month: 'short',
                        })}
                      </span>
                    </>
                  ) : (
                    <HardHat />
                  )}
                </div>
                <div>
                  <strong>{j.name}</strong>
                  <p>
                    {j.city} · {j.system}
                  </p>
                  <small>{j.team}</small>
                </div>
                <Badge>{j.status}</Badge>
              </Link>
            ))}
        </div>
      </section>
      <div className="demo-journey">
        <span>ÎNCEARCĂ FLUXUL COMPLET</span>
        <Link to="/#contact">1. Cere o evaluare</Link>
        <ArrowRight size={15} />
        <Link to="/admin/leads">2. Urmărește cererea</Link>
        <ArrowRight size={15} />
        <Link to="/admin/offers">3. Creează o ofertă</Link>
        <ArrowRight size={15} />
        <Link to="/admin/jobs">4. Planifică montajul</Link>
      </div>
    </>
  );
}
