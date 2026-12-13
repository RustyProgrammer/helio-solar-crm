import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Sun,
  BatteryCharging,
  Zap,
  Check,
  Menu,
  X,
  MoveUpRight,
} from 'lucide-react';
import { useDemo } from '../../app/DemoProvider';
import { Logo, Badge } from '../../shared/ui';
import { SolarScene } from './SolarScene';
import { DemoLauncher } from '../walkthrough/WalkthroughProvider';
export function WebsitePage() {
  const { state, addLead } = useDemo();
  const c = state.content;
  const [menu, setMenu] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    try {
      addLead({
        name: String(f.get('name')),
        email: String(f.get('email')),
        phone: String(f.get('phone')),
        city: String(f.get('city')),
        service: String(f.get('service')),
      });
      setSent(true);
      setError('');
    } catch (e) {
      setError((e as Error).message);
    }
  }
  return (
    <div className="website">
      <div className="demo-strip">
        <span>
          <span className="live-dot" /> Concept demonstrativ · companie și proiecte fictive
        </span>
        <div className="site-demo-actions">
          <Link to="/">
            Prezentarea platformei <ArrowUpRight size={14} />
          </Link>
          <DemoLauncher />
          <Link to="/admin">
            Explorează CRM & CMS <ArrowUpRight size={14} />
          </Link>
        </div>
      </div>
      <header className="site-nav">
        <Logo />
        <button
          className="icon-button mobile-menu"
          aria-label="Deschide meniul"
          aria-expanded={menu}
          onClick={() => setMenu(!menu)}
        >
          {menu ? <X /> : <Menu />}
        </button>
        <nav className={menu ? 'open' : ''} aria-label="Navigare site">
          {[
            ['Soluții', '#solutii'],
            ['Proiecte', '#proiecte'],
            ['Cum lucrăm', '#proces'],
          ].map(([label, url]) => (
            <a key={url} href={url} onClick={() => setMenu(false)}>
              {label}
            </a>
          ))}
          <a className="button small dark" href="#contact" onClick={() => setMenu(false)}>
            Hai să vorbim <ArrowUpRight size={16} />
          </a>
        </nav>
      </header>
      <main>
        <section className="hero">
          <div className="hero-copy">
            <p className="eyebrow">
              <span className="tiny-sun">✳</span> {c.eyebrow}
            </p>
            <h1>
              {c.headline.split('\n').map((line, i) => (
                <span key={i}>
                  {line}
                  {i === 0 && <br />}
                </span>
              ))}
            </h1>
            <p className="hero-description">{c.description}</p>
            <div className="hero-actions">
              <a className="button dark" href="#contact">
                Descoperă soluția ta <ArrowUpRight size={18} />
              </a>
              <a className="text-link" href="#proiecte">
                Vezi proiectele <ArrowRight size={16} />
              </a>
            </div>
            <div className="hero-footnote">
              <div className="sun-medallion">
                <Sun />
              </div>
              <p>
                Gândit pentru casa ta.
                <br />
                <strong>Pregătit pentru ziua de mâine.</strong>
              </p>
            </div>
          </div>
          <div className="hero-art">
            <SolarScene />
            <div className="art-label">
              <span className="live-dot" /> UN VIITOR MAI LUMINOS
            </div>
            <div className="energy-float">
              <span className="energy-icon">
                <Zap size={19} />
              </span>
              <div>
                <small>Energie de la tine, pentru tine</small>
                <strong>Acasă începe schimbarea.</strong>
              </div>
            </div>
            <span className="image-caption">Ilustrație de concept · Helio</span>
          </div>
        </section>
        <div className="benefit-line">
          <span>
            <Check /> Soluție adaptată consumului
          </span>
          <span>
            <Check /> Instalare și documentație
          </span>
          <span>
            <Check /> Suport după montaj
          </span>
          <span className="region">{c.area}</span>
        </div>
        <section className="site-section" id="solutii">
          <div className="section-heading">
            <div>
              <p className="eyebrow">01 / SOLUȚII CU SENS</p>
              <h2>
                Energia ta.
                <br />
                În ritmul tău.
              </h2>
            </div>
            <p>
              O casă, un atelier sau următorul tău proiect.
              <br />
              Începem cu ce ai nevoie și construim de acolo.
            </p>
          </div>
          <div className="solution-grid">
            {[
              {
                icon: Sun,
                n: '01',
                title: 'Soarele, la tine acasă.',
                text: 'Sisteme fotovoltaice dimensionate pentru consumul și spațiul tău.',
                tag: 'PANOURI FOTOVOLTAICE',
              },
              {
                icon: BatteryCharging,
                n: '02',
                title: 'Păstrează energia bună.',
                text: 'Stocare pentru energia produsă ziua și folosită atunci când ai nevoie.',
                tag: 'BATERII & SISTEME HIBRIDE',
              },
              {
                icon: Zap,
                n: '03',
                title: 'Mai mult pentru afacerea ta.',
                text: 'Soluții pentru spații comerciale, ateliere și afaceri care privesc înainte.',
                tag: 'SOLUȚII COMERCIALE',
              },
            ].map((s) => (
              <a href="#contact" className="solution-card" key={s.n}>
                <div className="card-top">
                  <s.icon strokeWidth={1.3} />
                  <span>{s.n}</span>
                </div>
                <p className="eyebrow">{s.tag}</p>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
                <span className="circle-arrow">
                  <ArrowUpRight />
                </span>
              </a>
            ))}
          </div>
        </section>
        <section className="projects-section site-section" id="proiecte">
          <div className="section-heading">
            <div>
              <p className="eyebrow">02 / POSIBILITĂȚI, ÎN PRACTICĂ</p>
              <h2>
                Fiecare acoperiș,
                <br />o poveste nouă.
              </h2>
            </div>
            <div>
              <p>
                Exemple de proiecte pentru prezentarea demo-ului.
                <br />
                Portofoliul se editează direct din CMS.
              </p>
              <Link className="text-link" to="/admin/cms">
                Explorează CMS-ul <ArrowUpRight size={16} />
              </Link>
            </div>
          </div>
          <div className="project-grid">
            {c.projects
              .filter((p) => p.visible)
              .map((p, i) => (
                <article className="project-card" key={p.id}>
                  <div className="project-art">
                    <SolarScene variant={i + 1} />
                    <Badge>{p.type}</Badge>
                  </div>
                  <div className="project-caption">
                    <div>
                      <h3>{p.title}</h3>
                      <p>
                        {p.location} <span>·</span> {p.power}
                      </p>
                    </div>
                    <a
                      href="#contact"
                      className="icon-button"
                      aria-label={`Solicită o soluție: ${p.title}`}
                    >
                      <MoveUpRight />
                    </a>
                  </div>
                </article>
              ))}
          </div>
        </section>
        <section className="process-section site-section" id="proces">
          <div>
            <p className="eyebrow">03 / CLAR, DE LA ÎNCEPUT</p>
            <h2>
              Tu te gândești la viitor.
              <br />
              Noi, la fiecare pas.
            </h2>
            <p className="muted">
              Un proces explicat simplu, cu un om alături
              <br />
              de tine în fiecare etapă.
            </p>
            <a className="button outline" href="#contact">
              Să începem cu o discuție <ArrowUpRight size={18} />
            </a>
          </div>
          <div className="steps">
            {[
              ['Ne cunoaștem', 'Vorbim despre consum, locuință și ce îți dorești.'],
              [
                'Găsim soluția potrivită',
                'Evaluăm amplasamentul și explicăm opțiunile într-o ofertă clară.',
              ],
              ['Punem lucrurile în mișcare', 'Planificăm montajul și documentația convenită.'],
              ['Rămânem aproape', 'Îți explicăm sistemul și modul de solicitare a suportului.'],
            ].map(([t, d], i) => (
              <div className="step" key={t}>
                <span>0{i + 1}</span>
                <div>
                  <h3>{t}</h3>
                  <p>{d}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
        <section className="faq-section site-section">
          <div>
            <p className="eyebrow">BINE DE ȘTIUT</p>
            <h2>
              Întrebări firești.
              <br />
              Răspunsuri clare.
            </h2>
          </div>
          <div>
            {[
              [
                'Ce sistem mi se potrivește?',
                'Pornim de la consum, suprafața disponibilă și obiectivele tale. Dimensionarea se confirmă după evaluarea tehnică.',
              ],
              [
                'Pot adăuga și o baterie?',
                'În multe configurații, da. Compatibilitatea invertorului și capacitatea potrivită se verifică înainte de ofertare.',
              ],
              [
                'Cât durează întregul proces?',
                'Durata depinde de proiect, echipamente și formalități. Calendarul se stabilește după evaluare; acest demo nu reprezintă o ofertă comercială.',
              ],
            ].map(([q, a]) => (
              <details key={q}>
                <summary>
                  {q}
                  <span>+</span>
                </summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </section>
        <section className="contact-section" id="contact">
          <div>
            <p className="eyebrow">URMĂTORUL PAS E SIMPLU</p>
            <h2>
              Hai să punem
              <br />
              soarele la treabă.
            </h2>
            <p>
              Spune-ne câteva lucruri despre proiect.
              <br />
              Restul începe cu o conversație.
            </p>
            <span className="contact-email">{c.email}</span>
            <span className="contact-sun">
              <Sun strokeWidth={0.7} />
            </span>
            <p className="contact-note">
              Formular demonstrativ. Folosește date fictive.
              <br />
              Nu se trimite niciun mesaj; cererea apare în CRM-ul acestui browser.
            </p>
          </div>
          <div className="contact-form-wrap">
            {sent ? (
              <div className="success-card" role="status">
                <Check size={38} />
                <h3>Cererea ta este în demo.</h3>
                <p>
                  Acum poți urmări ce se întâmplă în spatele site-ului: cererea este deja în CRM.
                </p>
                <Link className="button dark" to="/admin/leads">
                  Vezi cererea în CRM <ArrowRight size={18} />
                </Link>
                <button className="text-link" onClick={() => setSent(false)}>
                  Completează alt exemplu
                </button>
              </div>
            ) : (
              <form onSubmit={submit}>
                <h3>Proiectul tău începe aici.</h3>
                <div className="form-grid">
                  <label>
                    Nume
                    <input name="name" placeholder="Ex. Alex Demo" required maxLength={80} />
                  </label>
                  <label>
                    Telefon
                    <input
                      name="phone"
                      type="tel"
                      placeholder="Ex. 0700000000"
                      required
                      pattern="[+0-9 ()\-]{7,20}"
                    />
                  </label>
                  <label>
                    Localitate
                    <input name="city" placeholder="Ex. Brașov" required maxLength={80} />
                  </label>
                  <label>
                    Email (opțional)
                    <input
                      name="email"
                      type="email"
                      placeholder="demo@example.com"
                      maxLength={120}
                    />
                  </label>
                </div>
                <label>
                  Ce te interesează?
                  <select name="service">
                    <option>Sistem fotovoltaic</option>
                    <option>Fotovoltaice + baterie</option>
                    <option>Baterie de stocare</option>
                    <option>Sistem comercial</option>
                  </select>
                </label>
                <label className="check-label">
                  <input type="checkbox" required /> Am înțeles că aceasta este o simulare cu date
                  fictive.
                </label>
                {error && (
                  <p className="error" role="alert">
                    {error}
                  </p>
                )}
                <button className="button dark full">
                  Solicită o evaluare demo <ArrowUpRight size={18} />
                </button>
                <small className="muted">Fără emailuri, apeluri sau solicitări reale.</small>
              </form>
            )}
          </div>
        </section>
      </main>
      <footer className="site-footer">
        <Logo />
        <Link to="/">
          Prezentarea platformei <ArrowUpRight size={14} />
        </Link>
        <Link to="/admin">
          În culisele afacerii <ArrowUpRight size={16} />
        </Link>
        <small>© {new Date().getFullYear()} Helio · Brand fictiv · Demo by Mihai</small>
      </footer>
    </div>
  );
}
