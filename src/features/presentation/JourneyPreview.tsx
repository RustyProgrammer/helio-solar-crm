import { useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronRight,
  Circle,
  FileText,
  Globe,
  LayoutDashboard,
  PanelsTopLeft,
  Sparkles,
  Sun,
  CalendarDays,
  MousePointer2,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { TourLaunch } from '../walkthrough/WalkthroughProvider';
import { SolarScene } from '../website/SolarScene';

const stages = [
  {
    label: 'Atragi',
    icon: Globe,
    title: 'Un website care deschide conversația.',
    text: 'Clientul îți descoperă proiectele și cere o evaluare. Cererea ajunge în CRM, gata pentru următorul pas.',
    tour: 'website-request',
    link: '/demo',
    module: 'Website',
  },
  {
    label: 'Organizezi',
    icon: LayoutDashboard,
    title: 'Nicio conversație fără un pas următor.',
    text: 'O singură fișă pentru datele clientului, notițe, responsabil și stadiu. Echipa știe ce urmează.',
    tour: 'lead-management',
    link: '/admin/leads',
    module: 'CRM',
  },
  {
    label: 'Ofertezi',
    icon: FileText,
    title: 'De la interes la o ofertă clară.',
    text: 'Configurezi soluția, vezi totalul și urmărești oferta. Acceptarea simulată creează lucrarea în Instalări.',
    tour: 'offers',
    link: '/admin/offers',
    module: 'Oferte',
  },
  {
    label: 'Livrezi',
    icon: CalendarDays,
    title: 'Echipele în teren. Planul la vedere.',
    text: 'Dată, echipă și verificări, în aceeași lucrare. Bifează pașii din previzualizare și vezi progresul.',
    tour: 'installations',
    link: '/admin/jobs',
    module: 'Instalări',
  },
  {
    label: 'Actualizezi',
    icon: PanelsTopLeft,
    title: 'Website-ul ține pasul cu afacerea.',
    text: 'Editezi textele și portofoliul din CMS. Previzualizezi ciorna, apoi decizi ce publici.',
    tour: 'cms-home',
    link: '/admin/cms',
    module: 'CMS',
  },
];
export function HeroWorkspace() {
  return (
    <div
      className="pitch-hero-scene"
      aria-label="Previzualizare ilustrativă a fluxului website către CRM"
    >
      <div className="pitch-orbit orbit-one" />
      <div className="pitch-orbit orbit-two" />
      <div className="pitch-signal">
        <span />
        <Globe size={14} /> Cerere de pe website <ArrowRight size={14} /> CRM
      </div>
      <div className="pitch-hero-window">
        <div className="pitch-window-bar">
          <span className="pitch-window-dots">● ● ●</span>
          <span>helio / workspace</span>
          <span className="pitch-mini-avatar">AM</span>
        </div>
        <div className="pitch-window-content">
          <div className="pitch-window-heading">
            <div>
              <small>FIECARE PROIECT ÎNCEPE AICI</small>
              <h3>Cereri & clienți</h3>
            </div>
            <span className="pitch-tiny-add">+ Cerere</span>
          </div>
          <div className="pitch-mini-board">
            <div>
              <span className="pitch-column-name">
                Noi <b>02</b>
              </span>
              <div className="pitch-mini-card selected">
                <span className="pitch-mini-initials">AD</span>
                <strong>Ana Demo</strong>
                <small>Brașov · Fotovoltaice + baterie</small>
                <span className="pitch-card-line" />
                <span className="pitch-mini-tag">De contactat</span>
              </div>
              <div className="pitch-mini-card">
                <strong>Andrei Popescu</strong>
                <small>Discuție inițială</small>
              </div>
            </div>
            <div>
              <span className="pitch-column-name">
                Evaluare <b>01</b>
              </span>
              <div className="pitch-mini-card">
                <span className="pitch-mini-initials warm">EI</span>
                <strong>Elena Ionescu</strong>
                <small>Vizită tehnică</small>
                <span className="pitch-mini-tag neutral">Responsabil: Diana</span>
              </div>
              <div className="pitch-mini-placeholder">
                Un loc pentru
                <br />
                următorul proiect.
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="pitch-next-action">
        <span className="pitch-action-icon">
          <Check size={19} />
        </span>
        <div>
          <small>CLARITATE, LA FIECARE PAS</small>
          <strong>Client → Ofertă → Instalare</strong>
        </div>
        <ArrowUpRight size={20} />
      </div>
      <span className="pitch-scene-caption">
        Scenariu ilustrativ · explorează fluxul real în demo
      </span>
    </div>
  );
}
function Preview({
  index,
  checks,
  onCheck,
  onNext,
}: {
  index: number;
  checks: boolean[];
  onCheck: (index: number) => void;
  onNext: () => void;
}) {
  if (index === 0)
    return (
      <div className="pitch-mini-site">
        <div className="pitch-mini-site-nav">
          <strong>
            <Sun size={18} /> helio.
          </strong>
          <span>Energie pentru un nou început</span>
        </div>
        <div className="pitch-mini-site-body">
          <div>
            <small>ENERGIE BUNĂ. ÎNCEPE ACASĂ.</small>
            <h3>
              Mai mult soare.
              <br />
              <em>Mai multă libertate.</em>
            </h3>
            <p>O primă impresie care devine o conversație.</p>
            <button onClick={onNext}>
              Simulează cererea <ArrowUpRight size={14} />
            </button>
          </div>
          <SolarScene />
        </div>
        <div className="pitch-mini-form">
          <span>
            <Check size={14} /> Ana Demo
          </span>
          <span>Brașov</span>
          <span>Fotovoltaice + baterie</span>
        </div>
      </div>
    );
  if (index === 1)
    return (
      <div className="pitch-client-preview">
        <div className="pitch-preview-heading">
          <span className="pitch-round-initial">AD</span>
          <div>
            <small>CLIENT DEMONSTRATIV</small>
            <h3>Ana Demo</h3>
          </div>
          <span className="pitch-status">Evaluare</span>
        </div>
        <div className="pitch-preview-fields">
          <div>
            <small>LOCALITATE</small>
            <strong>Brașov</strong>
          </div>
          <div>
            <small>SOLUȚIE</small>
            <strong>Fotovoltaice + baterie</strong>
          </div>
          <div>
            <small>RESPONSABIL</small>
            <strong>Alex Marin</strong>
          </div>
          <div>
            <small>URMĂTORUL PAS</small>
            <strong>Evaluare tehnică</strong>
          </div>
        </div>
        <div className="pitch-client-note">
          <span>09:30</span>
          <p>
            Clientul dorește o soluție pentru locuință și stocarea energiei. Stabilim vizita
            tehnică.
          </p>
        </div>
        <button className="pitch-preview-action" onClick={onNext}>
          Continuă la ofertă <ArrowRight size={15} />
        </button>
      </div>
    );
  if (index === 2)
    return (
      <div className="pitch-offer-preview">
        <div className="pitch-preview-heading">
          <span className="pitch-round-initial">
            <FileText size={22} />
          </span>
          <div>
            <small>OFERTĂ DEMONSTRATIVĂ</small>
            <h3>Un plan. Toate detaliile.</h3>
          </div>
        </div>
        <div className="pitch-offer-row">
          <span>Sistem fotovoltaic</span>
          <strong>20.000 RON</strong>
        </div>
        <div className="pitch-offer-row">
          <span>Baterie de stocare</span>
          <strong>8.000 RON</strong>
        </div>
        <div className="pitch-offer-row">
          <span>Instalare</span>
          <strong>4.000 RON</strong>
        </div>
        <div className="pitch-offer-total">
          <span>Total ilustrativ</span>
          <strong>
            32.000 <small>RON</small>
          </strong>
        </div>
        <button className="pitch-preview-action" onClick={onNext}>
          Simulează acceptarea <Check size={16} />
        </button>
        <p className="pitch-preview-note">
          Exemplu de prezentare, fără valoare de ofertă comercială.
        </p>
      </div>
    );
  if (index === 3)
    return (
      <div className="pitch-job-preview">
        <div className="pitch-preview-heading">
          <span className="pitch-round-initial">
            <CalendarDays size={22} />
          </span>
          <div>
            <small>LUCRARE · ANA DEMO</small>
            <h3>Pregătită pentru echipă.</h3>
          </div>
        </div>
        <div className="pitch-job-meta">
          <span>Echipa 01 · Alex & Vlad</span>
          <strong>{checks.filter(Boolean).length}/4 verificări</strong>
        </div>
        <div className="pitch-checklist">
          {[
            'Evaluare tehnică',
            'Echipamente confirmate',
            'Montaj și verificări',
            'Documente de predare',
          ].map((label, i) => (
            <button key={label} aria-pressed={checks[i]} onClick={() => onCheck(i)}>
              {checks[i] ? <Check size={18} /> : <Circle size={18} />}
              <span>{label}</span>
            </button>
          ))}
        </div>
        <p className="pitch-job-result" role="status">
          {checks.every(Boolean)
            ? 'Toți pașii sunt bifați. Exemplul este pregătit pentru predare.'
            : 'Bifează pașii pentru a vedea progresul acestui exemplu.'}
        </p>
      </div>
    );
  return (
    <div className="pitch-cms-preview">
      <div className="pitch-preview-heading">
        <span className="pitch-round-initial">
          <PanelsTopLeft size={22} />
        </span>
        <div>
          <small>CMS · PREVIZUALIZARE</small>
          <h3>O poveste mereu actuală.</h3>
        </div>
      </div>
      <div className="pitch-cms-columns">
        <div>
          <small>TITLU PRINCIPAL</small>
          <p>
            Energie pentru
            <br />
            următorul capitol.
          </p>
          <span className="pitch-cms-draft">
            <Circle size={9} /> Ciornă salvată
          </span>
          <small>EDITEZI. PREVIZUALIZEZI. PUBLICI.</small>
        </div>
        <div className="pitch-cms-render">
          <Sun size={21} />
          <h4>
            Energie pentru
            <br />
            următorul capitol.
          </h4>
          <span>Descoperă soluția ta ↗</span>
        </div>
      </div>
      <p className="pitch-preview-note">
        În demo, publicarea actualizează website-ul doar în browserul tău.
      </p>
    </div>
  );
}
export function JourneyPreview() {
  const [index, setIndex] = useState(0);
  const [checks, setChecks] = useState([true, true, false, false]);
  const current = stages[index];
  return (
    <div className="pitch-journey">
      <div className="pitch-journey-tabs" aria-label="Etapele platformei">
        {stages.map((s, i) => (
          <button key={s.label} aria-pressed={index === i} onClick={() => setIndex(i)}>
            <span>0{i + 1}</span>
            <s.icon size={18} />
            {s.label}
            <ChevronRight size={15} />
          </button>
        ))}
      </div>
      <div className="pitch-journey-body">
        <div className="pitch-journey-copy" aria-live="polite">
          <span className="pitch-kicker">
            {current.module} / 0{index + 1}
          </span>
          <h3>{current.title}</h3>
          <p>{current.text}</p>
          <TourLaunch className="pitch-button ink" id={current.tour}>
            Vezi demonstrația <ArrowUpRight size={16} />
          </TourLaunch>
          <Link className="pitch-text-link" to={current.link}>
            Explorează {current.module.toLowerCase()} <ArrowRight size={14} />
          </Link>
          <span className="pitch-local-example">
            <MousePointer2 size={13} /> Previzualizare interactivă · date fictive
          </span>
        </div>
        <div className="pitch-preview-shell">
          <div className="pitch-preview-shell-bar">
            <span>● ● ●</span>
            <span>helio / {current.module.toLowerCase()}</span>
            <span>DEMO</span>
          </div>
          <Preview
            index={index}
            checks={checks}
            onCheck={(i) => setChecks((c) => c.map((v, n) => (n === i ? !v : v)))}
            onNext={() => setIndex((i) => Math.min(i + 1, 4))}
          />
        </div>
      </div>
    </div>
  );
}
export function AssistantTeaser() {
  const [choice, setChoice] = useState(0);
  const prompts = [
    {
      question: 'Ce urmăresc azi?',
      answer:
        'Un exemplu: verifică sarcinile scadente, apoi lucrările programate. În demo, răspunsul se calculează din datele curente și îți arată sursele.',
      sources: ['Calendar', 'Instalări'],
      tour: 'assistant-priorities',
    },
    {
      question: 'Pregătește un follow-up.',
      answer:
        'Asistentul propune un mesaj și o sarcină pentru clientul ales. Revizuiești propunerea și confirmi crearea sarcinii. Niciun email nu este trimis.',
      sources: ['Fișă client', 'Oferte'],
      tour: 'assistant-followup',
    },
    {
      question: 'O idee pentru website?',
      answer:
        'Primești un titlu și o descriere în tonul ales. Le poți aplica în ciorna CMS, pentru revizuire. Publicarea rămâne decizia ta.',
      sources: ['Ciornă CMS'],
      tour: 'assistant-cms',
    },
  ];
  const p = prompts[choice];
  return (
    <div className="pitch-assist-widget">
      <div className="pitch-assist-top">
        <Sparkles size={20} />
        <strong>Helio Assist</strong>
        <span>DEMO</span>
      </div>
      <div className="pitch-assist-prompts" aria-label="Exemple pentru asistent">
        {prompts.map((p, i) => (
          <button key={p.question} aria-pressed={i === choice} onClick={() => setChoice(i)}>
            {p.question}
          </button>
        ))}
      </div>
      <div className="pitch-assist-reply" aria-live="polite">
        <span className="pitch-assist-spark">✳</span>
        <p>{p.answer}</p>
      </div>
      <div className="pitch-assist-sources">
        <small>CONTEXT LOCAL</small>
        {p.sources.map((s) => (
          <span key={s}>
            <FileText size={12} />
            {s}
          </span>
        ))}
      </div>
      <TourLaunch id={p.tour} className="pitch-assist-launch">
        Urmărește acest scenariu <ArrowUpRight size={16} />
      </TourLaunch>
    </div>
  );
}
