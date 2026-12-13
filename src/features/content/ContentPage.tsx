import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Check, Globe, Plus, Save } from 'lucide-react';
import { useDemo } from '../../app/DemoProvider';
import { Badge, Modal, PageHeading } from '../../shared/ui';
import type { SiteContent } from './domain';
import { SolarScene } from '../website/SolarScene';
export function ContentPage() {
  const { state, update, publish, toast } = useDemo();
  const [tab, setTab] = useState('Pagina principală');
  const [error, setError] = useState('');
  const [adding, setAdding] = useState(false);
  const draft = state.draft;
  const dirty = JSON.stringify(draft) !== JSON.stringify(state.content);
  const patch = (changes: Partial<SiteContent>) =>
    update((s) => ({ ...s, draft: { ...s.draft, ...changes } }));
  function add(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    patch({
      projects: [
        ...draft.projects,
        {
          id: crypto.randomUUID(),
          title: String(f.get('title')),
          location: String(f.get('location')),
          power: String(f.get('power')),
          type: String(f.get('type')),
          visible: true,
        },
      ],
    });
    setAdding(false);
  }
  return (
    <>
      <PageHeading
        eyebrow="WEBSITE-UL TĂU, ÎN MÂINILE TALE"
        title="Conținut care ține pasul cu tine."
        description="Actualizează textele și proiectele. Previzualizează, apoi publică."
      >
        <div className="heading-actions">
          <Link className="button outline" to="/demo">
            Vezi site-ul <ArrowUpRight size={16} />
          </Link>
          <button
            className="button dark"
            onClick={() => {
              try {
                publish();
                setError('');
              } catch (e) {
                setError((e as Error).message);
              }
            }}
          >
            <Globe size={17} /> Publică modificările
          </button>
        </div>
      </PageHeading>
      <div className="cms-status">
        <span>
          <Check size={16} /> Ciorna se salvează automat în acest browser
        </span>
        <Badge tone={dirty ? 'orange' : 'green'}>
          {dirty ? 'Modificări nepublicate' : 'Conținut la zi'}
        </Badge>
      </div>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      <div className="filter-tabs cms-tabs">
        {['Pagina principală', 'Portofoliu', 'Date de contact'].map((t) => (
          <button key={t} className={tab === t ? 'active' : ''} onClick={() => setTab(t)}>
            {t}
          </button>
        ))}
      </div>
      {tab === 'Pagina principală' && (
        <div className="cms-layout">
          <section className="panel cms-editor">
            <div className="panel-title">
              <div>
                <h2>Prima impresie contează.</h2>
                <p>Mesajul principal al website-ului.</p>
              </div>
              <Save size={19} />
            </div>
            <label>
              Supratitlu
              <input
                maxLength={80}
                value={draft.eyebrow}
                onChange={(e) => patch({ eyebrow: e.target.value })}
              />
            </label>
            <label>
              Titlu principal
              <textarea
                maxLength={120}
                rows={3}
                value={draft.headline}
                onChange={(e) => patch({ headline: e.target.value })}
              />
            </label>
            <label>
              Descriere
              <textarea
                rows={4}
                maxLength={350}
                value={draft.description}
                onChange={(e) => patch({ description: e.target.value })}
              />
            </label>
            <p className="field-hint">
              Folosește propoziții scurte și un beneficiu clar. O linie nouă separă rândurile
              titlului.
            </p>
          </section>
          <section className="cms-preview">
            <div className="preview-browser">
              <span />
              <span />
              <span />
              <p>helio · previzualizare ciornă</p>
            </div>
            <div className="preview-content">
              <p className="eyebrow">{draft.eyebrow}</p>
              <h2>{draft.headline}</h2>
              <p>{draft.description}</p>
              <span className="button dark small">
                Descoperă soluția ta <ArrowUpRight size={16} />
              </span>
            </div>
            <SolarScene variant={5} />
          </section>
        </div>
      )}
      {tab === 'Portofoliu' && (
        <>
          <div className="portfolio-toolbar">
            <p className="muted">Proiectele vizibile apar pe website după publicare.</p>
            <button className="button dark small" onClick={() => setAdding(true)}>
              <Plus size={16} /> Adaugă proiect
            </button>
          </div>
          <div className="cms-projects">
            {draft.projects.map((p, i) => (
              <section className="panel cms-project" key={p.id}>
                <SolarScene variant={i + 6} />
                <div>
                  <label>
                    Titlu proiect
                    <input
                      maxLength={100}
                      value={p.title}
                      onChange={(e) =>
                        patch({
                          projects: draft.projects.map((x) =>
                            x.id === p.id ? { ...x, title: e.target.value } : x,
                          ),
                        })
                      }
                    />
                  </label>
                  <div className="form-grid">
                    <label>
                      Localitate
                      <input
                        maxLength={80}
                        value={p.location}
                        onChange={(e) =>
                          patch({
                            projects: draft.projects.map((x) =>
                              x.id === p.id ? { ...x, location: e.target.value } : x,
                            ),
                          })
                        }
                      />
                    </label>
                    <label>
                      Configurație
                      <input
                        maxLength={80}
                        value={p.power}
                        onChange={(e) =>
                          patch({
                            projects: draft.projects.map((x) =>
                              x.id === p.id ? { ...x, power: e.target.value } : x,
                            ),
                          })
                        }
                      />
                    </label>
                  </div>
                  <label className="check-label">
                    <input
                      type="checkbox"
                      checked={p.visible}
                      onChange={(e) =>
                        patch({
                          projects: draft.projects.map((x) =>
                            x.id === p.id ? { ...x, visible: e.target.checked } : x,
                          ),
                        })
                      }
                    />{' '}
                    Vizibil pe website
                  </label>
                </div>
              </section>
            ))}
          </div>
        </>
      )}
      {tab === 'Date de contact' && (
        <section className="panel cms-editor contact-editor">
          <div className="panel-title">
            <h2>Unde te găsesc clienții.</h2>
          </div>
          <label>
            Email de prezentare
            <input
              type="email"
              value={draft.email}
              onChange={(e) => patch({ email: e.target.value })}
            />
          </label>
          <label>
            Zone deservite
            <input
              value={draft.area}
              maxLength={160}
              onChange={(e) => patch({ area: e.target.value })}
            />
          </label>
          <p className="field-hint">
            Emailul este afișat ca text de prezentare. Demo-ul nu trimite mesaje.
          </p>
        </section>
      )}
      <div className="cms-bottom-note">
        <Globe size={18} />
        <p>
          Publicarea actualizează site-ul doar în browserul tău. Ceilalți vizitatori văd propria
          versiune a demo-ului.
        </p>
        <button
          className="text-link"
          onClick={() => {
            patch(structuredClone(state.content));
            toast('Ciorna a fost înlocuită cu versiunea publicată.');
          }}
        >
          Revino la conținutul publicat
        </button>
      </div>
      {adding && (
        <Modal title="Adaugă un proiect demonstrativ" onClose={() => setAdding(false)}>
          <form onSubmit={add}>
            <label>
              Titlu
              <input name="title" required maxLength={100} />
            </label>
            <label>
              Localitate
              <input name="location" required maxLength={80} />
            </label>
            <label>
              Configurație
              <input name="power" required placeholder="8 kWp + 10 kWh" maxLength={80} />
            </label>
            <label>
              Tip
              <select name="type">
                <option>Rezidențial</option>
                <option>Comercial</option>
                <option>Stocare</option>
              </select>
            </label>
            <button className="button dark">Adaugă în ciornă</button>
          </form>
        </Modal>
      )}
    </>
  );
}
