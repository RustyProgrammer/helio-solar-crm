import {
  createContext,
  useContext,
  useState,
  useRef,
  useEffect,
  useLayoutEffect,
  useCallback,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Play,
  Pause,
  ArrowRight,
  RotateCcw,
  X,
  Check,
  Search,
  MousePointer2,
  Film,
} from 'lucide-react';
import { useDemo } from '../../app/DemoProvider';
import { Modal } from '../../shared/ui';
import { createWorkflows } from './catalog';
import type { Workflow, FocusBox, Phase } from './domain';
import { performStep, focusBox } from './browserDriver';
import './walkthrough.css';

const WalkthroughContext = createContext<{
  open: () => void;
  active: boolean;
  start: (id: string) => void;
} | null>(null);
export function TourLaunch({
  id,
  children,
  className,
}: {
  id: string;
  children: ReactNode;
  className?: string;
}) {
  const tour = useContext(WalkthroughContext);
  return (
    <button className={className} disabled={!tour || tour.active} onClick={() => tour?.start(id)}>
      {children}
    </button>
  );
}
export function DemoLauncher() {
  const tour = useContext(WalkthroughContext);
  if (!tour) return null;
  return (
    <button className="tour-launcher" onClick={tour.open} disabled={tour.active} aria-label="Demo">
      <Play size={14} fill="currentColor" /> Demo
    </button>
  );
}
function Catalog({
  onClose,
  onStart,
}: {
  onClose: () => void;
  onStart: (workflow: Workflow) => void;
}) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('Toate');
  const workflows = createWorkflows();
  const visible = workflows.filter(
    (w) =>
      (category === 'Toate' || w.category === category) &&
      `${w.title} ${w.summary}`.toLocaleLowerCase('ro').includes(query.toLocaleLowerCase('ro')),
  );
  return (
    <Modal title="Vezi Helio în acțiune" onClose={onClose}>
      <div data-tour-ui className="tour-catalog">
        <p className="tour-intro">
          Alege un proces. Cursorul îți arată unde apasă, completează câmpurile și explică fiecare
          pas.
        </p>
        <div className="tour-catalog-note">
          <MousePointer2 size={20} />
          <span>
            <strong>În ritmul tău.</strong> Primul pas pornește imediat. Continuă pas cu pas sau
            activează redarea automată. La ieșire, datele tale sunt restaurate.
          </span>
        </div>
        <label className="tour-search">
          <Search size={17} />
          <input
            aria-label="Caută o demonstrație"
            placeholder="Ce vrei să descoperi?"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <div className="tour-categories">
          {['Toate', 'Site', 'CRM', 'CMS', 'Asistent AI', 'Flux complet'].map((c) => (
            <button key={c} aria-pressed={c === category} onClick={() => setCategory(c)}>
              {c}
            </button>
          ))}
        </div>
        <div className="tour-catalog-list">
          {visible.map((w) => (
            <button
              key={w.id}
              className="tour-choice"
              data-workflow={w.id}
              onClick={() => onStart(w)}
            >
              <span
                className={`tour-category-icon category-${w.category === 'Flux complet' ? 'full' : w.category.toLowerCase().replaceAll(' ', '-')}`}
              >
                <Film size={20} />
              </span>
              <span>
                <small>
                  {w.category} · {w.steps.length} pași
                </small>
                <strong>{w.title}</strong>
                <span>{w.summary}</span>
              </span>
              <Play size={17} />
            </button>
          ))}
          {!visible.length && (
            <p className="empty">Nu am găsit demonstrații pentru această căutare.</p>
          )}
        </div>
        <p className="field-hint">
          Date fictive, într-o copie temporară. Niciun email trimis. Exportul CSV descarcă un
          exemplu local; tipărirea PDF este explicată, fără deschiderea automată a ferestrei
          browserului.
        </p>
      </div>
    </Modal>
  );
}
const phaseLabels: Record<Phase, string> = {
  ready: 'Pregătim demonstrația',
  explaining: 'Urmează această acțiune',
  moving: 'Urmărește cursorul',
  clicking: 'Click aici',
  typing: 'Completăm câmpul',
  result: 'Vezi rezultatul',
  complete: 'Demonstrație încheiată',
  error: 'Demonstrația s-a oprit',
};
export function WalkthroughProvider({ children }: { children: ReactNode }) {
  const { beginPresentation, endPresentation } = useDemo();
  const navigate = useNavigate();
  const location = useLocation();
  const [catalog, setCatalog] = useState(false);
  const [workflow, setWorkflow] = useState<Workflow | null>(null);
  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState<Phase>('ready');
  const [busy, setBusy] = useState(false);
  const [paused, setPaused] = useState(false);
  const [automatic, setAutomatic] = useState(false);
  const [speed, setSpeed] = useState(1.25);
  const [hint, setHint] = useState('');
  const [error, setError] = useState('');
  const [box, setBox] = useState<FocusBox | null>(null);
  const [cursor, setCursor] = useState({ x: 35, y: 90, duration: 0, visible: false });
  const [pulse, setPulse] = useState(0);
  const [generation, setGeneration] = useState(0);
  const [host, setHost] = useState<HTMLElement>(document.body);
  const layer = useRef<HTMLDivElement>(null);
  const controller = useRef<AbortController | null>(null);
  const originalRoute = useRef('/');
  const active = useRef<Workflow | null>(null);
  const target = useRef<HTMLElement | null>(null);
  const busyRef = useRef(false);
  const pausedRef = useRef(false);
  const speedRef = useRef(speed);
  speedRef.current = speed;
  const beginRef = useRef(beginPresentation);
  beginRef.current = beginPresentation;
  const stop = useCallback(() => {
    controller.current?.abort();
    controller.current = null;
    active.current = null;
    busyRef.current = false;
    pausedRef.current = false;
    target.current = null;
    setWorkflow(null);
    setBusy(false);
    setPaused(false);
    setAutomatic(false);
    setBox(null);
    setHint('');
    endPresentation();
    navigate(originalRoute.current);
    document.body.classList.remove('tour-active');
    requestAnimationFrame(() =>
      document.querySelector<HTMLButtonElement>('.tour-launcher')?.focus(),
    );
  }, [endPresentation, navigate]);
  const start = (w: Workflow) => {
    if (!active.current) originalRoute.current = location.pathname + location.hash;
    controller.current?.abort();
    controller.current = new AbortController();
    active.current = w;
    busyRef.current = false;
    pausedRef.current = false;
    target.current = null;
    setCatalog(false);
    setWorkflow(w);
    setIndex(0);
    setPhase('ready');
    setBusy(false);
    setPaused(false);
    setAutomatic(false);
    setError('');
    setHint('');
    setBox(null);
    setCursor({ x: 35, y: 90, duration: 0, visible: false });
    document.body.classList.add('tour-active');
    beginRef.current();
    navigate(w.route);
    setGeneration((n) => n + 1);
  };
  const run = useCallback(async (nextIndex: number) => {
    const current = active.current;
    const signal = controller.current?.signal;
    if (!current || !signal || signal.aborted || busyRef.current) return;
    if (nextIndex >= current.steps.length) {
      setPhase('complete');
      setAutomatic(false);
      return;
    }
    busyRef.current = true;
    setBusy(true);
    setIndex(nextIndex);
    setError('');
    try {
      await performStep(current.steps[nextIndex], {
        signal,
        speed: () => speedRef.current,
        paused: () => pausedRef.current,
        reducedMotion: () => matchMedia('(prefers-reduced-motion: reduce)').matches,
        phase: setPhase,
        focus: (el) => {
          target.current = el;
          setBox(focusBox(el));
        },
        cursor: (x, y, duration) => setCursor({ x, y, duration, visible: true }),
        pulse: () => setPulse((n) => n + 1),
        hint: setHint,
      });
      if (!signal.aborted) {
        setPhase(nextIndex === current.steps.length - 1 ? 'complete' : 'result');
        if (nextIndex === current.steps.length - 1) setAutomatic(false);
      }
    } catch (e) {
      if (!signal.aborted) {
        setError(e instanceof Error ? e.message : 'Pasul nu a putut fi executat.');
        setPhase('error');
        setAutomatic(false);
      }
    } finally {
      if (!signal.aborted) {
        busyRef.current = false;
        setBusy(false);
      }
    }
  }, []);
  useEffect(() => {
    if (workflow) void run(0);
  }, [generation, run]);
  useEffect(() => {
    if (!workflow || busy || paused || !automatic || phase !== 'result') return;
    const id = setTimeout(() => void run(index + 1), 2400 * speed);
    return () => clearTimeout(id);
  }, [workflow, busy, paused, automatic, phase, index, speed, run]);
  useEffect(() => {
    if (!workflow) return;
    const update = () => {
      const dialog = [...document.querySelectorAll<HTMLDialogElement>('dialog[open]')].at(-1);
      setHost(dialog || document.body);
      if (target.current?.isConnected) setBox(focusBox(target.current));
      else setBox(null);
    };
    const observer = new MutationObserver(update);
    observer.observe(document.getElementById('root')!, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['open'],
    });
    const interval = setInterval(update, 100);
    window.addEventListener('resize', update);
    document.addEventListener('scroll', update, true);
    update();
    const key = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopImmediatePropagation();
        stop();
        return;
      }
      if (event.key === 'Tab') {
        event.preventDefault();
        event.stopImmediatePropagation();
        const controls = [
          ...document.querySelectorAll<HTMLElement>(
            '[data-tour-panel] button:not(:disabled), [data-tour-panel] input:not(:disabled), [data-tour-panel] select:not(:disabled)',
          ),
        ];
        const current = controls.indexOf(document.activeElement as HTMLElement);
        const next =
          current < 0
            ? event.shiftKey
              ? controls.length - 1
              : 0
            : (current + (event.shiftKey ? -1 : 1) + controls.length) % controls.length;
        controls[next]?.focus({ preventScroll: true });
        return;
      }
      if (!(event.target as HTMLElement)?.closest('[data-tour-panel]')) {
        event.preventDefault();
        event.stopImmediatePropagation();
      }
    };
    document.addEventListener('keydown', key, true);
    return () => {
      observer.disconnect();
      clearInterval(interval);
      window.removeEventListener('resize', update);
      document.removeEventListener('scroll', update, true);
      document.removeEventListener('keydown', key, true);
    };
  }, [workflow, stop]);
  useLayoutEffect(() => {
    const element = layer.current;
    if (!workflow || !element) return;
    if (typeof element.showPopover === 'function' && !element.matches(':popover-open'))
      element.showPopover();
    const first = element.querySelector<HTMLButtonElement>('[data-tour-panel] button');
    first?.focus({ preventScroll: true });
    return () => {
      if (element.matches(':popover-open')) element.hidePopover();
    };
  }, [host, workflow]);
  useEffect(
    () => () => {
      controller.current?.abort();
      document.body.classList.remove('tour-active');
    },
    [],
  );
  function togglePause() {
    const value = !pausedRef.current;
    pausedRef.current = value;
    setPaused(value);
  }
  const current = workflow?.steps[index];
  return (
    <WalkthroughContext.Provider
      value={{
        open: () => setCatalog(true),
        active: !!workflow,
        start: (id) => {
          const found = createWorkflows().find((w) => w.id === id);
          if (found) start(found);
        },
      }}
    >
      {children}
      {catalog && <Catalog onClose={() => setCatalog(false)} onStart={start} />}
      {workflow &&
        createPortal(
          <div ref={layer} popover="manual" className="tour-layer" data-tour-ui data-phase={phase}>
            <div className="tour-shield" aria-hidden="true" />
            {box && (
              <div
                className="tour-focus"
                aria-hidden="true"
                style={{ left: box.left, top: box.top, width: box.width, height: box.height }}
              />
            )}
            {cursor.visible && (
              <div
                className="tour-cursor"
                aria-hidden="true"
                style={{
                  transform: `translate3d(${cursor.x}px,${cursor.y}px,0)`,
                  transitionDuration: `${cursor.duration}ms`,
                }}
              >
                <svg width="29" height="35" viewBox="0 0 29 35">
                  <path d="M3 2L24 19L14 20L10 30Z" />
                </svg>
                <span className="tour-cursor-label">
                  {phase === 'typing' ? 'Scriem' : phase === 'clicking' ? 'Click' : 'Demo'}
                </span>
                {pulse > 0 && <i key={pulse} className="tour-ripple" />}
              </div>
            )}
            <section
              className="tour-player"
              data-tour-panel
              role="region"
              aria-label="Demonstrație ghidată"
            >
              <div className="tour-player-top">
                <span>
                  <span className="live-dot" /> {workflow.category} · {index + 1}/
                  {workflow.steps.length}
                </span>
                <button className="icon-button" onClick={stop} aria-label="Oprește demonstrația">
                  <X size={17} />
                </button>
              </div>
              <div
                className="tour-progress"
                aria-label="Progres"
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={workflow.steps.length}
                aria-valuenow={index + (phase === 'result' || phase === 'complete' ? 1 : 0)}
              >
                <span style={{ width: `${((index + 1) / workflow.steps.length) * 100}%` }} />
              </div>
              <div className="tour-explanation" aria-live="polite" aria-atomic="true">
                <small>{paused ? 'Pauză' : phaseLabels[phase]}</small>
                <h2>{phase === 'complete' ? 'Ai văzut întregul proces.' : current?.title}</h2>
                <p>
                  {phase === 'error'
                    ? error
                    : phase === 'complete'
                      ? 'Poți relua demonstrația sau reveni la explorare. La ieșire, restaurăm automat datele tale de dinaintea turului.'
                      : hint || current?.explanation}
                </p>
              </div>
              <div className="tour-player-controls">
                <button
                  className="button outline small"
                  onClick={togglePause}
                  disabled={phase === 'complete' || phase === 'error'}
                  aria-label={paused ? 'Continuă demonstrația' : 'Pune demonstrația pe pauză'}
                >
                  {paused ? <Play size={15} /> : <Pause size={15} />}{' '}
                  {paused ? 'Continuă' : 'Pauză'}
                </button>
                {phase === 'complete' || phase === 'error' ? (
                  <button className="button dark small" onClick={stop}>
                    <Check size={15} /> Înapoi la explorare
                  </button>
                ) : (
                  <button
                    className="button dark small"
                    disabled={busy || paused}
                    onClick={() => void run(index + 1)}
                  >
                    {busy ? 'Urmărește acțiunea…' : 'Pasul următor'}
                    <ArrowRight size={16} />
                  </button>
                )}
              </div>
              <div className="tour-options">
                <label>
                  <input
                    type="checkbox"
                    checked={automatic}
                    disabled={phase === 'complete' || phase === 'error'}
                    onChange={(e) => setAutomatic(e.target.checked)}
                  />{' '}
                  Redare automată
                </label>
                <label>
                  Ritm
                  <select
                    aria-label="Ritmul demonstrației"
                    value={speed}
                    onChange={(e) => setSpeed(Number(e.target.value))}
                  >
                    <option value={1.25}>Lent</option>
                    <option value={0.85}>Normal</option>
                    <option value={0.5}>Rapid</option>
                  </select>
                </label>
                <button
                  className="text-link"
                  onClick={() => start(workflow)}
                  aria-label="Reia demonstrația"
                >
                  <RotateCcw size={13} /> Reia
                </button>
              </div>
              <p className="tour-local-note">Date temporare · Ieșire oricând cu Esc</p>
            </section>
          </div>,
          host,
        )}
    </WalkthroughContext.Provider>
  );
}
