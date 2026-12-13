import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  ArrowRight,
  Sun,
  Play,
  Menu,
  X,
  Check,
  Sparkles,
  MoveDown,
  Globe,
  LayoutDashboard,
  PanelsTopLeft,
} from 'lucide-react';
import { DemoLauncher, TourLaunch } from '../walkthrough/WalkthroughProvider';
import { createWorkflows } from '../walkthrough/catalog';
import { HeroWorkspace, JourneyPreview, AssistantTeaser } from './JourneyPreview';
import './presentation.css';

const questions = [
  [
    'Ce pot încerca în această prezentare?',
    'Un website de firmă fotovoltaică, preluarea cererilor în CRM, oferte, instalări, calendar, CMS și un asistent demonstrativ. Poți explora singur sau urmări tururi cu explicații și cursor animat.',
  ],
  [
    'Este deja un sistem de producție?',
    'Aceasta este o demonstrație frontend cu date fictive. Un proiect pentru firma ta presupune adaptarea identității și a fluxurilor, apoi implementarea serviciilor necesare: backend, autentificare, acces pentru echipă și integrări. Acestea se stabilesc în funcție de afacerea ta.',
  ],
  [
    'Ce se întâmplă cu modificările mele?',
    'În explorarea liberă, modificările se salvează în browserul tău. Tururile ghidate folosesc o copie temporară și restaurează datele la oprire. Alte persoane au propria versiune a demo-ului. Folosește doar date fictive.',
  ],
  [
    'Asistentul este conectat la AI?',
    'Momentan este o simulare locală: răspunsuri pe scenarii, calcule și surse din datele demo. Arată cum ar putea funcționa un viitor asistent conectat. Nu există model AI sau căutare semantică activă și nu se trimit emailuri.',
  ],
  [
    'Pot vedea platforma și de pe telefon?',
    'Da. Site-ul, CRM-ul, CMS-ul, asistentul și demonstrațiile sunt adaptate pentru desktop și mobil. Poți începe direct din browser, fără cont pentru acest demo.',
  ],
];
export function PresentationPage() {
  const [menu, setMenu] = useState(false);
  const tourCount = createWorkflows().length;
  useEffect(() => {
    const previous = document.title;
    document.title = 'Helio — De la primul interes, până la ultimul panou';
    return () => {
      document.title = previous;
    };
  }, []);
  return (
    <div className="pitch">
      <a className="pitch-skip" href="#platforma">
        Mergi la prezentarea platformei
      </a>
      <div className="pitch-dark-intro">
        <header className="pitch-nav">
          <Link to="/" className="pitch-brand" aria-label="Helio — prezentarea platformei">
            <Sun strokeWidth={1.5} />
            <span>
              helio<span className="pitch-brand-dot">.</span>
            </span>
            <small>
              BUSINESS
              <br />
              CONNECTED
            </small>
          </Link>
          <button
            className="pitch-menu-button"
            aria-label="Meniul prezentării"
            aria-expanded={menu}
            onClick={() => setMenu(!menu)}
          >
            {menu ? <X /> : <Menu />}
          </button>
          <nav className={menu ? 'is-open' : ''} aria-label="Prezentare comercială">
            <a href="#platforma" onClick={() => setMenu(false)}>
              Platforma
            </a>
            <a href="#in-actiune" onClick={() => setMenu(false)}>
              În acțiune
            </a>
            <a href="#intrebari" onClick={() => setMenu(false)}>
              Întrebări
            </a>
          </nav>
          <div className="pitch-nav-actions">
            <DemoLauncher />
            <Link className="pitch-nav-cta" to="/admin">
              Intră în produs <ArrowUpRight size={15} />
            </Link>
          </div>
        </header>
        <div>
          <section className="pitch-hero">
            <div className="pitch-hero-copy">
              <p className="pitch-kicker">
                <span className="pitch-live" /> PENTRU FIRME CARE INSTALEAZĂ VIITORUL
              </p>
              <h1>
                De la primul <br />
                interes.
                <br />
                <em>
                  Până la ultimul <br />
                  panou.
                </em>
              </h1>
              <p className="pitch-hero-description">
                Website, clienți, oferte și echipe. Conectate într-un singur parcurs, gândit pentru
                afacerea ta cu fotovoltaice.
              </p>
              <div className="pitch-hero-actions">
                <TourLaunch id="full-workflow" className="pitch-button lime">
                  <Play size={15} fill="currentColor" /> Vezi cum funcționează{' '}
                  <ArrowUpRight size={17} />
                </TourLaunch>
                <a href="#in-actiune" className="pitch-text-link light">
                  Descoperă platforma <MoveDown size={15} />
                </a>
              </div>
              <div className="pitch-hero-facts">
                <span>
                  <Check size={13} /> Demo fără cont
                </span>
                <span>
                  <Check size={13} /> {tourCount} tururi ghidate
                </span>
                <span>Date fictive. Posibilități concrete.</span>
              </div>
            </div>
            <HeroWorkspace />
          </section>
          <div className="pitch-capability-strip">
            <span>O SINGURĂ EXPERIENȚĂ</span>
            <p>
              Website <i>↗</i> CRM <i>↗</i> Oferte <i>↗</i> Instalări <i>↗</i> CMS <i>↗</i> Asistent
            </p>
            <span>
              DIN PRIMUL CLICK.
              <br />
              PÂNĂ ÎN TEREN.
            </span>
          </div>
        </div>
      </div>
      <main>
        <section className="pitch-section pitch-manifesto" id="platforma">
          <div>
            <span className="pitch-kicker">01 / AFACEREA TA, CU O IMAGINE DE ANSAMBLU</span>
            <h2>
              Tu vezi potențialul
              <br />
              fiecărui acoperiș.
              <br />
              <span>
                Vezi și ce urmează
                <br />
                pentru fiecare client.
              </span>
            </h2>
          </div>
          <div className="pitch-manifesto-right">
            <p>
              O firmă de instalări înseamnă mai mult decât montaj. Înseamnă cereri, discuții,
              oferte, programări și o reputație construită proiect cu proiect.
            </p>
            <p>
              Helio pune aceste etape în aceeași experiență. Din exterior, o imagine profesionistă.
              În interior, un loc clar pentru fiecare pas.
            </p>
            <div className="pitch-outcome-rows">
              <div>
                <Globe size={21} />
                <span>
                  <strong>Te prezinți convingător.</strong>
                  <small>Un website care pune în valoare ce faci.</small>
                </span>
                <span>01</span>
              </div>
              <div>
                <LayoutDashboard size={21} />
                <span>
                  <strong>Știi unde este fiecare proiect.</strong>
                  <small>Client, responsabil, stadiu și următoarea acțiune.</small>
                </span>
                <span>02</span>
              </div>
              <div>
                <PanelsTopLeft size={21} />
                <span>
                  <strong>Ții informația la zi.</strong>
                  <small>Conținut, oferte și activitate, în același produs.</small>
                </span>
                <span>03</span>
              </div>
            </div>
          </div>
        </section>
        <section className="pitch-section pitch-product" id="in-actiune">
          <div className="pitch-section-heading">
            <div>
              <span className="pitch-kicker">02 / DIN CLICK ÎN CLICK, TOTUL CAPĂTĂ SENS</span>
              <h2>
                O cerere nouă.
                <br />
                <em>Un parcurs întreg.</em>
              </h2>
            </div>
            <p>
              Alege o etapă. Încearcă previzualizarea.
              <br />
              Apoi vezi procesul complet, în produs.
            </p>
          </div>
          <JourneyPreview />
        </section>
        <section className="pitch-assistant-section" id="asistent">
          <div className="pitch-assistant-inner">
            <div className="pitch-assistant-copy">
              <span className="pitch-kicker">
                <Sparkles size={14} /> 03 / UN PAS ÎNAINTE
              </span>
              <h2>
                Datele au
                <br />o poveste.
                <br />
                <em>Întreabă-le.</em>
              </h2>
              <p>
                Un raport înainte de ședință. Contextul unui client înainte de apel. Un text nou
                pentru website.
              </p>
              <p>
                Explorează cum poate arăta lucrul cu un asistent care îți arată sursele și
                pregătește acțiuni pe care tu le confirmi.
              </p>
              <Link className="pitch-text-link light" to="/admin/assistant">
                Explorează Helio Assist <ArrowUpRight size={17} />
              </Link>
              <small className="pitch-ai-disclosure">
                7 scenarii demonstrative. Răspunsuri locale, fără model AI conectat.
              </small>
            </div>
            <AssistantTeaser />
          </div>
        </section>
        <section className="pitch-section pitch-explore">
          <div className="pitch-section-heading">
            <div>
              <span className="pitch-kicker">04 / PRIVEȘTE DIN AMBELE PERSPECTIVE</span>
              <h2>
                Frumos pentru client.
                <br />
                <em>Clar pentru echipă.</em>
              </h2>
            </div>
            <p>
              Același produs. Două experiențe care
              <br />
              lucrează împreună.
            </p>
          </div>
          <div className="pitch-explore-grid">
            <Link to="/demo" className="pitch-explore-card customer">
              <span className="pitch-explore-number">01 / DIN EXTERIOR</span>
              <div className="pitch-customer-poster">
                <Sun size={40} strokeWidth={1} />
                <span>
                  Mai mult soare.
                  <br />
                  <em>Mai multă libertate.</em>
                </span>
                <div className="pitch-panel-illustration">
                  <i />
                  <i />
                  <i />
                  <i />
                  <i />
                  <i />
                </div>
              </div>
              <div className="pitch-explore-caption">
                <div>
                  <h3>Website-ul care te reprezintă.</h3>
                  <p>Vezi exemplul de prezentare pentru o firmă solară.</p>
                </div>
                <ArrowUpRight />
              </div>
            </Link>
            <Link to="/admin" className="pitch-explore-card team">
              <span className="pitch-explore-number">02 / DIN INTERIOR</span>
              <div className="pitch-team-poster">
                <div>
                  <span className="pitch-live" /> HELIO WORKSPACE
                </div>
                <h3>
                  Fiecare proiect.
                  <br />
                  La locul lui.
                </h3>
                <div className="pitch-team-line">
                  <span>Client</span>
                  <span>Ofertă</span>
                  <span>Instalare</span>
                </div>
                <div className="pitch-team-bars">
                  <i />
                  <i />
                  <i />
                  <i />
                  <i />
                </div>
              </div>
              <div className="pitch-explore-caption">
                <div>
                  <h3>Un punct de plecare pentru echipă.</h3>
                  <p>Intră în CRM și explorează datele demonstrative.</p>
                </div>
                <ArrowUpRight />
              </div>
            </Link>
          </div>
        </section>
        <section className="pitch-section pitch-delivery">
          <span className="pitch-kicker">DE LA CONCEPT LA AFACEREA TA</span>
          <div className="pitch-delivery-grid">
            <h2>
              Experiența e aici.
              <br />
              <span>
                Următorul pas e<br />
                să fie a ta.
              </span>
            </h2>
            <div>
              <h3>Ce poți vedea acum</h3>
              <p>
                Un produs demonstrativ complet: site, fluxuri CRM, CMS și asistent. Îl poți încerca,
                modifica și reseta, direct în browser.
              </p>
              <div className="pitch-delivery-divider" />
              <h3>Ce adaptăm într-un proiect real</h3>
              <p>
                Identitatea firmei, etapele de lucru, accesul echipei și integrările necesare.
                Backend-ul, autentificarea și conectarea serviciilor se definesc pentru
                implementarea de producție.
              </p>
              <a href="#in-actiune" className="pitch-text-link">
                Începe cu fluxul care te interesează <ArrowRight size={16} />
              </a>
            </div>
          </div>
        </section>
        <section className="pitch-section pitch-faq" id="intrebari">
          <div>
            <span className="pitch-kicker">CÂTEVA LUCRURI CLARE, DE LA ÎNCEPUT</span>
            <h2>
              Întrebări bune.
              <br />
              <em>Răspunsuri directe.</em>
            </h2>
          </div>
          <div>
            {questions.map(([q, a], i) => (
              <details key={q}>
                <summary>
                  <span>0{i + 1}</span>
                  {q}
                  <span className="pitch-faq-plus">+</span>
                </summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </section>
        <section className="pitch-finale">
          <div className="pitch-finale-orbit" />
          <span className="pitch-kicker">CLARITATEA SE VEDE CEL MAI BINE ÎN ACȚIUNE.</span>
          <h2>
            Următorul click
            <br />
            îți arată <em>tot parcursul.</em>
          </h2>
          <p>De la cererea unui client, până la instalarea finalizată.</p>
          <TourLaunch id="full-workflow" className="pitch-button ink">
            <Play size={15} fill="currentColor" /> Pornește demonstrația completă{' '}
            <ArrowUpRight size={18} />
          </TourLaunch>
          <span className="pitch-finale-note">În ritmul tău · fără cont · ieșire oricând</span>
        </section>
      </main>
      <footer className="pitch-footer">
        <Link to="/" className="pitch-brand">
          <Sun strokeWidth={1.5} />
          <span>helio.</span>
        </Link>
        <p>
          Un concept{' '}
          <a href="https://github.com/RustyProgrammer/helio-solar-crm">
            Helio <ArrowUpRight size={12} />
          </a>
        </p>
        <div>
          <Link to="/demo">Website demo</Link>
          <Link to="/admin">Workspace</Link>
          <a href="#intrebari">Despre demonstrație</a>
        </div>
        <small>
          © {new Date().getFullYear()} · Prezentare de concept. Companie, proiecte și date fictive.
        </small>
      </footer>
    </div>
  );
}
