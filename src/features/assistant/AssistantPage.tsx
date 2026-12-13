import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  ArrowUpRight,
  Bot,
  Check,
  Download,
  Send,
  Sparkles,
  BookOpen,
  RotateCcw,
} from 'lucide-react';
import { useDemo } from '../../app/DemoProvider';
import { PageHeading } from '../../shared/ui';
import { today } from '../../shared/model';
import { useCases, type AssistantReply, type AssistantRequest, type Tone } from './domain';
import { DemoAssistantGateway } from './demoAssistant';
import { applyAssistantAction } from './application';
import './assistant.css';

const gateway = new DemoAssistantGateway();
interface Message {
  id: string;
  question: string;
  reply: AssistantReply;
  outcome?: 'applied' | 'cancelled';
  error?: string;
}
function downloadReport(text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = 'helio-raport-demo.txt';
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function AssistantPage() {
  const { state, update, presenting } = useDemo();
  const location = useLocation();
  const fromCms = location.state?.from === '/admin/cms';
  const [input, setInput] = useState(fromCms ? useCases.find((c) => c.id === 'cms')!.prompt : '');
  const [leadId, setLeadId] = useState(
    state.leads.find((l) => l.id === 'l3')?.id || state.leads[0]?.id || '',
  );
  const [tone, setTone] = useState<Tone>('direct');
  const [messages, setMessages] = useState<Message[]>([]);
  const [busy, setBusy] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const consumed = useRef(new Set<string>());
  const latestState = useRef(state);
  latestState.current = state;
  const end = useRef<HTMLDivElement>(null);
  const composer = useRef<HTMLTextAreaElement>(null);
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );
  useEffect(() => {
    if (messages.length && !presenting)
      end.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [messages.length, presenting]);

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!input.trim() || timer.current) return;
    const request: AssistantRequest = { prompt: input.trim(), leadId, tone };
    setBusy(true);
    setInput('');
    timer.current = setTimeout(() => {
      const reply = gateway.respond(request, latestState.current, today());
      setMessages((m) => [...m, { id: crypto.randomUUID(), question: request.prompt, reply }]);
      setBusy(false);
      timer.current = null;
    }, 650);
  }
  function act(message: Message, apply: boolean) {
    if (!message.reply.action || consumed.current.has(message.id)) return;
    try {
      if (apply) {
        const next = applyAssistantAction(
          latestState.current,
          message.reply.action,
          `assist-${message.id}`,
        );
        consumed.current.add(message.id);
        latestState.current = next;
        update(() => next);
      } else consumed.current.add(message.id);
      setMessages((ms) =>
        ms.map((m) =>
          m.id === message.id
            ? { ...m, outcome: apply ? 'applied' : 'cancelled', error: undefined }
            : m,
        ),
      );
    } catch (e) {
      setMessages((ms) =>
        ms.map((m) =>
          m.id === message.id
            ? { ...m, error: e instanceof Error ? e.message : 'Acțiunea nu a fost aplicată.' }
            : m,
        ),
      );
    }
  }
  return (
    <div className="assistant-page">
      <PageHeading
        eyebrow="MAI PUȚINĂ CĂUTARE. MAI MULTĂ CLARITATE."
        title="Helio Assist"
        description="Întreabă. Verifică sursele. Alege pasul următor."
      >
        <span className="assistant-demo-badge">
          <Sparkles size={15} /> Asistent AI · demo
        </span>
      </PageHeading>
      <div className="assistant-disclosure">
        <Bot size={23} />
        <div>
          <strong>Un exemplu de lucru cu un viitor asistent AI.</strong>
          <p>
            Acum: răspunsuri prestabilite și calcule pe datele din acest browser. Simularea RAG
            arată sursele locale; nu există model AI, căutare semantică sau conexiune externă.
          </p>
        </div>
      </div>
      <div className="assistant-layout">
        <aside className="assistant-scenarios" aria-label="Scenarii pentru asistent">
          <p className="eyebrow">ÎNCEARCĂ UN SCENARIU</p>
          <div className="assistant-case-list">
            {useCases.map((c, i) => (
              <button
                key={c.id}
                data-assistant-case={c.id}
                disabled={busy}
                onClick={() => {
                  setInput(c.prompt);
                  requestAnimationFrame(() => composer.current?.focus());
                }}
              >
                <span className="assistant-case-number">0{i + 1}</span>
                <span>
                  <strong>{c.label}</strong>
                  <small>{c.description}</small>
                </span>
                <ArrowUpRight size={15} />
              </button>
            ))}
          </div>
          <p className="assistant-side-note">
            Alege un exemplu, apoi trimite mesajul. Poți scrie și numele complet al unui client
            existent în CRM.
          </p>
        </aside>
        <section className="assistant-chat" aria-label="Chat demonstrativ">
          <div className="assistant-chat-head">
            <div>
              <span className="assistant-orb">
                <Sparkles size={21} />
              </span>
              <div>
                <strong>Asistentul echipei tale</strong>
                <small>
                  <span className="live-dot" /> Simulare locală
                </small>
              </div>
            </div>
            <button
              className="icon-button"
              aria-label="Conversație nouă"
              title="Conversație nouă"
              disabled={busy}
              onClick={() => {
                setMessages([]);
                setInput('');
                consumed.current.clear();
              }}
            >
              <RotateCcw size={18} />
            </button>
          </div>
          <div className="assistant-context">
            <label>
              Client pentru scenariu
              <select
                aria-label="Client pentru asistent"
                value={leadId}
                onChange={(e) => setLeadId(e.target.value)}
                disabled={busy}
              >
                {!state.leads.length && <option value="">Niciun client</option>}
                {state.leads.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Ton pentru CMS
              <select
                aria-label="Ton pentru CMS"
                value={tone}
                onChange={(e) => setTone(e.target.value as Tone)}
                disabled={busy}
              >
                <option value="direct">Clar și direct</option>
                <option value="warm">Cald și apropiat</option>
              </select>
            </label>
          </div>
          <div
            className="assistant-conversation"
            role="log"
            aria-label="Conversație"
            aria-live="polite"
          >
            {!messages.length && !busy && (
              <div className="assistant-welcome">
                <BookOpen size={30} />
                <h2>Datele tale, într-o conversație.</h2>
                <p>
                  De la situația unui client la o ciornă pentru website. Fiecare răspuns explică pe
                  ce se bazează.
                </p>
                <div>
                  <span>01 · Întreabă</span>
                  <span>02 · Verifică</span>
                  <span>03 · Confirmă</span>
                </div>
              </div>
            )}
            {messages.map((m) => (
              <article className="assistant-message" key={m.id}>
                <div className="assistant-question">
                  <small>TU</small>
                  <p>{m.question}</p>
                </div>
                <div className="assistant-answer">
                  <span className="assistant-answer-label">
                    <Sparkles size={14} /> HELIO ASSIST · DEMO
                  </span>
                  <h2>{m.reply.title}</h2>
                  <p className="assistant-response-text">{m.reply.text}</p>
                  {m.reply.metrics && (
                    <div className="assistant-metrics">
                      {m.reply.metrics.map((metric) => (
                        <div key={metric.label}>
                          <small>{metric.label}</small>
                          <strong>{metric.value}</strong>
                        </div>
                      ))}
                    </div>
                  )}
                  {m.reply.sources.length > 0 && (
                    <details className="assistant-sources">
                      <summary>
                        <BookOpen size={15} /> Surse consultate ({m.reply.sources.length})
                      </summary>
                      <p>
                        Instantaneu la momentul răspunsului. Cere un răspuns nou după modificarea
                        datelor.
                      </p>
                      <div className="assistant-source-list">
                        {m.reply.sources.map((s) => (
                          <article key={s.id}>
                            <strong>{s.label}</strong>
                            <p>{s.excerpt}</p>
                            <Link to={s.route}>
                              Deschide modulul <ArrowUpRight size={12} />
                            </Link>
                          </article>
                        ))}
                      </div>
                    </details>
                  )}
                  {m.reply.report && (
                    <button
                      className="button outline small assistant-download"
                      onClick={() => downloadReport(m.reply.report!)}
                    >
                      <Download size={15} /> Descarcă raportul
                    </button>
                  )}
                  {m.reply.action && (
                    <div className="assistant-action-preview">
                      <span className="eyebrow">PROPUNERE · NECESITĂ CONFIRMARE</span>
                      {m.reply.action.kind === 'task' ? (
                        <>
                          <h3>{m.reply.action.title}</h3>
                          <p>
                            Data: <strong>{m.reply.action.date}</strong> · Sarcină deschisă în
                            calendar.
                          </p>
                          <p>Nu trimite emailuri și nu contactează clientul.</p>
                        </>
                      ) : (
                        <>
                          <h3>{m.reply.action.headline}</h3>
                          <p>{m.reply.action.description}</p>
                          <p>
                            <strong>Se modifică doar titlul și descrierea din ciorna CMS.</strong>{' '}
                            Publicarea rămâne o acțiune separată în CMS.
                          </p>
                        </>
                      )}
                      {m.error && (
                        <p role="alert" className="assistant-error">
                          {m.error}
                        </p>
                      )}
                      {!m.outcome ? (
                        <div className="assistant-action-buttons">
                          <button
                            className="button dark small"
                            disabled={!!m.error}
                            onClick={() => act(m, true)}
                          >
                            {m.reply.action.kind === 'task'
                              ? 'Confirmă sarcina'
                              : 'Aplică în ciorna CMS'}
                          </button>
                          <button className="button outline small" onClick={() => act(m, false)}>
                            Renunță la propunere
                          </button>
                        </div>
                      ) : (
                        <p role="status" className="assistant-outcome">
                          <Check size={16} />
                          {m.outcome === 'cancelled'
                            ? 'Propunere anulată. Datele nu au fost modificate.'
                            : m.reply.action.kind === 'task'
                              ? 'Sarcină creată în calendar. Niciun mesaj trimis.'
                              : 'Ciornă CMS actualizată. Website-ul publicat nu s-a schimbat.'}
                        </p>
                      )}
                      {m.outcome === 'applied' && (
                        <Link
                          className="assistant-result-link"
                          to={m.reply.action.kind === 'task' ? '/admin/calendar' : '/admin/cms'}
                        >
                          {m.reply.action.kind === 'task'
                            ? 'Vezi sarcina în calendar'
                            : 'Revizuiește ciorna în CMS'}{' '}
                          <ArrowUpRight size={14} />
                        </Link>
                      )}
                    </div>
                  )}
                </div>
              </article>
            ))}
            {busy && (
              <p className="assistant-working" role="status">
                <span className="live-dot" /> Pregătim răspunsul demonstrativ din datele locale…
              </p>
            )}
            <div ref={end} />
          </div>
          <form className="assistant-composer" onSubmit={submit}>
            <label className="sr-only" htmlFor="assistant-prompt">
              Mesaj pentru asistent
            </label>
            <textarea
              id="assistant-prompt"
              ref={composer}
              aria-label="Mesaj pentru asistent"
              placeholder="De exemplu: Pregătește un raport comercial"
              value={input}
              maxLength={600}
              rows={2}
              disabled={busy}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  e.currentTarget.form?.requestSubmit();
                }
              }}
            />
            <div>
              <small>Doar date fictive · conversația se închide la ieșirea din pagină</small>
              <button
                className="button dark small"
                type="submit"
                disabled={busy || !input.trim()}
                aria-label="Trimite mesajul"
              >
                <Send size={15} /> Trimite
              </button>
            </div>
          </form>
          <div className="assistant-session-note" aria-live="polite">
            {presenting
              ? 'Tur ghidat: acțiunile folosesc date temporare, restaurate la oprire.'
              : 'Explorare liberă: acțiunile confirmate se păstrează în acest browser.'}
          </div>
        </section>
      </div>
    </div>
  );
}
