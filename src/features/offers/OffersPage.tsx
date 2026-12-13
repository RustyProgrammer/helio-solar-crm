import { useState, type FormEvent } from 'react';
import { Plus, FileText, ArrowRight, Printer } from 'lucide-react';
import { useDemo } from '../../app/DemoProvider';
import { Badge, Empty, Modal, PageHeading } from '../../shared/ui';
import { money, today, dateLabel } from '../../shared/model';
import { offerTotal } from './domain';
export function OffersPage() {
  const { state, update, acceptOffer, toast } = useDemo();
  const [adding, setAdding] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const [costs, setCosts] = useState([22000, 10000, 4500]);
  const offer = state.offers.find((o) => o.id === selected);
  const client = state.leads.find((l) => l.id === offer?.leadId);
  function create(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const next = {
      id: `OF-${crypto.randomUUID().slice(0, 6).toUpperCase()}`,
      leadId: String(f.get('lead')),
      system: String(f.get('system')),
      panels: costs[0],
      battery: costs[1],
      installation: costs[2],
      status: 'Ciornă' as const,
      createdAt: today(),
    };
    update((s) => ({ ...s, offers: [next, ...s.offers] }));
    setAdding(false);
    setSelected(next.id);
    toast('Oferta a fost creată.');
  }
  return (
    <>
      <PageHeading
        eyebrow="DE LA DISCUȚIE LA DECIZIE"
        title="Oferte clare. Alegeri simple."
        description="Pregătește o soluție, urmărește răspunsul și pornește lucrarea."
      >
        <button className="button dark" onClick={() => setAdding(true)}>
          <Plus size={18} /> Ofertă nouă
        </button>
      </PageHeading>
      <div className="info-banner">
        <FileText size={20} />
        <span>
          Prețuri ilustrative în RON, totaluri finale de prezentare. Trimiterea și acceptarea sunt
          simulate.
        </span>
      </div>
      <div className="offer-grid">
        {state.offers.map((o) => (
          <button className="offer-card" key={o.id} onClick={() => setSelected(o.id)}>
            <div className="offer-card-head">
              <span className="document-icon">
                <FileText />
              </span>
              <Badge
                tone={o.status === 'Ciornă' ? 'gray' : o.status === 'Trimisă' ? 'orange' : 'green'}
              >
                {o.status}
              </Badge>
            </div>
            <small>
              {o.id} · {dateLabel(o.createdAt)}
            </small>
            <h2>{state.leads.find((l) => l.id === o.leadId)?.name}</h2>
            <p>{o.system}</p>
            <div className="offer-card-total">
              <strong>{money(offerTotal(o))}</strong>
              <ArrowRight size={19} />
            </div>
          </button>
        ))}
      </div>
      {!state.offers.length && <Empty>Creează prima ofertă pentru un client din CRM.</Empty>}
      {adding && (
        <Modal title="Construiește o ofertă" onClose={() => setAdding(false)}>
          <form onSubmit={create}>
            <label>
              Client
              <select name="lead" required>
                {state.leads
                  .filter((l) => l.stage !== 'Pierdut')
                  .map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.name} · {l.city}
                    </option>
                  ))}
              </select>
            </label>
            <label>
              Soluție propusă
              <input
                name="system"
                required
                maxLength={120}
                defaultValue="Helio Hybrid 8 kWp + baterie 10 kWh"
              />
            </label>
            {['Panouri și invertor (RON)', 'Baterie (RON)', 'Instalare și servicii (RON)'].map(
              (t, i) => (
                <label key={t}>
                  {t}
                  <input
                    type="number"
                    min="0"
                    max="10000000"
                    required
                    value={costs[i]}
                    onChange={(e) =>
                      setCosts((c) => c.map((v, n) => (n === i ? Number(e.target.value) : v)))
                    }
                  />
                </label>
              ),
            )}
            <div className="quote-total">
              <span>Total ofertă</span>
              <strong>{money(costs.reduce((s, v) => s + v, 0))}</strong>
            </div>
            <button className="button dark full">Creează oferta</button>
          </form>
        </Modal>
      )}
      {offer && (
        <Modal title={`Oferta ${offer.id}`} onClose={() => setSelected(null)}>
          <div className="quote-print">
            <div className="quote-brand">
              helio<span>.</span>
              <Badge>{offer.status}</Badge>
            </div>
            <p className="eyebrow">O SOLUȚIE PENTRU VIITORUL TĂU</p>
            <h2>{offer.system}</h2>
            <p className="muted">
              Pregătită pentru {client?.name} · {client?.city}
            </p>
            <div className="quote-lines">
              {[
                ['Panouri și invertor', offer.panels],
                ['Baterie de stocare', offer.battery],
                ['Instalare și servicii', offer.installation],
              ].map(([label, value]) => (
                <div key={label}>
                  <span>{label}</span>
                  <strong>{money(Number(value))}</strong>
                </div>
              ))}
            </div>
            <div className="quote-total">
              <span>Total de prezentare</span>
              <strong>{money(offerTotal(offer))}</strong>
            </div>
            <p className="field-hint">
              Exemplu fictiv. Nu constituie ofertă comercială sau contract. Configurația și
              prețurile nu au fost validate tehnic.
            </p>
          </div>
          <div className="modal-actions">
            <button className="button outline" onClick={() => window.print()}>
              <Printer size={16} /> Tipărește / PDF
            </button>
            {offer.status === 'Ciornă' && (
              <button
                className="button dark"
                onClick={() => {
                  update((s) => ({
                    ...s,
                    offers: s.offers.map((o) =>
                      o.id === offer.id ? { ...o, status: 'Trimisă' } : o,
                    ),
                    leads: s.leads.map((l) =>
                      l.id === offer.leadId && l.stage !== 'Câștigat'
                        ? { ...l, stage: 'Ofertă trimisă', value: offerTotal(offer) }
                        : l,
                    ),
                  }));
                  toast('Trimitere simulată. Niciun email nu a fost expediat.');
                }}
              >
                Simulează trimiterea
              </button>
            )}
            {offer.status === 'Trimisă' && (
              <button className="button dark" onClick={() => acceptOffer(offer.id)}>
                Simulează acceptarea
              </button>
            )}
            {offer.status === 'Acceptată' && <Badge>Lucrare creată în Instalări</Badge>}
          </div>
        </Modal>
      )}
    </>
  );
}
