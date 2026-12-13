import type { FocusBox, Phase, Target, TourStep } from './domain';

const normalize = (value: string) => value.replace(/\s+/g, ' ').trim();
export function findTarget(target: Target): HTMLElement | null {
  const root = target.scope ? document.querySelector(target.scope) : document;
  if (!root) return null;
  if (target.label) {
    const byAria = [...root.querySelectorAll<HTMLElement>('[aria-label]')].find(
      (el) => el.getAttribute('aria-label') === target.label && !el.closest('[data-tour-ui]'),
    );
    if (byAria) return byAria;
    for (const label of root.querySelectorAll('label')) {
      const copy = label.cloneNode(true) as HTMLElement;
      copy.querySelectorAll('input,select,textarea').forEach((el) => el.remove());
      if (normalize(copy.textContent || '') === target.label) return label.control;
    }
    return null;
  }
  const candidates = [...root.querySelectorAll<HTMLElement>(target.css || 'button')].filter(
    (el) =>
      !el.closest('[data-tour-ui]') &&
      (!target.text || normalize(el.textContent || '').includes(target.text)),
  );
  return candidates.find((el) => el.getClientRects().length > 0) || candidates[0] || null;
}
export function focusBox(element: HTMLElement): FocusBox {
  const rect = element.getBoundingClientRect();
  const margin = 6;
  const left = Math.max(4, rect.left - margin);
  const top = Math.max(4, rect.top - margin);
  return {
    left,
    top,
    width: Math.max(0, Math.min(innerWidth - 4, rect.right + margin) - left),
    height: Math.max(0, Math.min(innerHeight - 4, rect.bottom + margin) - top),
  };
}
export interface DriverContext {
  signal: AbortSignal;
  speed: () => number;
  paused: () => boolean;
  reducedMotion: () => boolean;
  phase: (phase: Phase) => void;
  focus: (element: HTMLElement) => void;
  cursor: (x: number, y: number, duration: number) => void;
  pulse: () => void;
  hint: (text: string) => void;
}
export function assertActive(signal: AbortSignal) {
  if (signal.aborted) throw new DOMException('Demonstrație oprită', 'AbortError');
}
export function delay(ms: number, signal: AbortSignal): Promise<void> {
  assertActive(signal);
  return new Promise((resolve, reject) => {
    const abort = () => {
      clearTimeout(timer);
      reject(new DOMException('Demonstrație oprită', 'AbortError'));
    };
    const timer = setTimeout(() => {
      signal.removeEventListener('abort', abort);
      resolve();
    }, ms);
    signal.addEventListener('abort', abort, { once: true });
  });
}
async function wait(ms: number, c: DriverContext) {
  let remaining = ms * c.speed();
  do {
    assertActive(c.signal);
    const paused = c.paused();
    const slice = paused ? 70 : Math.min(70, remaining);
    await delay(Math.max(1, slice), c.signal);
    if (!paused) remaining -= slice;
  } while (remaining > 0 || c.paused());
}
async function locate(target: Target, c: DriverContext) {
  for (let i = 0; i < 40; i++) {
    assertActive(c.signal);
    const element = findTarget(target);
    if (element) return element;
    await delay(75, c.signal);
  }
  throw new Error(
    'Controlul acestui pas nu mai este disponibil. Reia demonstrația pentru a reveni la scenariul inițial.',
  );
}
async function point(element: HTMLElement, c: DriverContext) {
  assertActive(c.signal);
  element.scrollIntoView({
    block: 'center',
    inline: 'center',
    behavior: c.reducedMotion() ? 'instant' : 'smooth',
  });
  await wait(c.reducedMotion() ? 100 : 650, c);
  // Reserve the bottom of the viewport for the explanation; dialogs have their own scroll area.
  const rect = element.getBoundingClientRect();
  const panel = document.querySelector('[data-tour-panel]')?.getBoundingClientRect();
  if (panel && rect.bottom > panel.top - 22 && !element.closest('dialog')) {
    window.scrollBy({ top: rect.bottom - panel.top + 60, behavior: 'instant' });
    await wait(120, c);
  }
  c.focus(element);
  c.phase('moving');
  const box = element.getBoundingClientRect();
  const duration = c.reducedMotion() ? 0 : 850 * c.speed();
  c.cursor(
    Math.min(innerWidth - 32, Math.max(12, box.left + Math.min(box.width * 0.55, 180))),
    Math.max(12, box.top + box.height / 2),
    duration,
  );
  await wait(c.reducedMotion() ? 180 : 1100, c);
}
async function pulse(c: DriverContext) {
  c.phase('clicking');
  c.pulse();
  await wait(480, c);
}
async function revealNavigation(element: HTMLElement, c: DriverContext) {
  let toggle: HTMLElement | null = null;
  if (
    element.closest('.sidebar') &&
    matchMedia('(max-width:700px)').matches &&
    !document.querySelector('.sidebar.expanded')
  )
    toggle = document.querySelector('[aria-label="Meniu administrare"]');
  if (
    element.closest('.site-nav nav') &&
    matchMedia('(max-width:700px)').matches &&
    !document.querySelector('.site-nav nav.open')
  )
    toggle = document.querySelector('[aria-label="Deschide meniul"]');
  if (toggle) {
    c.hint('Deschidem meniul de navigare. Urmărește cursorul, apoi opțiunea aleasă.');
    await point(toggle, c);
    await pulse(c);
    assertActive(c.signal);
    toggle.click();
    await wait(500, c);
    c.hint('');
  }
}
function setField(element: HTMLInputElement | HTMLTextAreaElement, value: string) {
  const prototype =
    element instanceof HTMLTextAreaElement
      ? HTMLTextAreaElement.prototype
      : HTMLInputElement.prototype;
  Object.getOwnPropertyDescriptor(prototype, 'value')!.set!.call(element, value);
  element.dispatchEvent(new Event('input', { bubbles: true }));
  element.dispatchEvent(new Event('change', { bubbles: true }));
}
export async function performStep(step: TourStep, c: DriverContext) {
  c.phase('explaining');
  c.hint('');
  const element = await locate(step.target, c);
  await wait(1300, c);
  await revealNavigation(element, c);
  await point(element, c);
  if (step.action.type === 'observe') {
    c.phase('result');
    await wait(700, c);
    return;
  }
  await pulse(c);
  assertActive(c.signal);
  const previousDialog = document.querySelector<HTMLDialogElement>('dialog[open]');
  const previousUrl = location.href;
  if (step.action.type === 'click') {
    if ((element as HTMLButtonElement).disabled)
      throw new Error('Acțiunea nu este disponibilă în această etapă. Reia demonstrația.');
    element.click();
  } else if (step.action.type === 'fill') {
    if (!(element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement))
      throw new Error('Câmpul demonstrat nu mai este disponibil.');
    element.focus({ preventScroll: true });
    c.phase('typing');
    const atomic = element instanceof HTMLInputElement && ['number', 'date'].includes(element.type);
    if (atomic) {
      setField(element, step.action.value);
      await wait(600, c);
    } else {
      setField(element, '');
      for (const character of step.action.value) {
        await wait(36, c);
        assertActive(c.signal);
        setField(element, element.value + character);
      }
    }
  } else if (step.action.type === 'select') {
    if (!(element instanceof HTMLSelectElement))
      throw new Error('Lista de opțiuni nu mai este disponibilă.');
    const requested = step.action.value;
    const option = [...element.options].find(
      (o) => o.value === requested || o.textContent?.includes(requested),
    );
    if (!option) throw new Error('Opțiunea demonstrată nu este disponibilă. Reia demonstrația.');
    element.focus({ preventScroll: true });
    element.value = option.value;
    element.dispatchEvent(new Event('change', { bubbles: true }));
  } else if (step.action.type === 'check') {
    if (!(element instanceof HTMLInputElement) || element.type !== 'checkbox')
      throw new Error('Bifa demonstrată nu este disponibilă.');
    if (element.checked !== step.action.checked) element.click();
  }
  await wait(900, c);
  assertActive(c.signal);
  if (step.action.type === 'click') {
    const opened = document.querySelector<HTMLDialogElement>('dialog[open]');
    let result: HTMLElement | null = null;
    if (opened && opened !== previousDialog) {
      result = opened;
      c.hint(
        `S-a deschis „${opened.getAttribute('aria-label') || 'fișa'}”. Urmărește panoul evidențiat; în pasul următor lucrăm în această fereastră.`,
      );
    } else if (location.href !== previousUrl) {
      result = location.hash
        ? document.getElementById(location.hash.slice(1))
        : document.querySelector('.page-heading, .hero-copy');
    } else if (!element.isConnected || (previousDialog && !opened)) {
      result = document.querySelector('.success-card, .page-heading, .hero-copy');
    }
    if (result) {
      c.focus(result);
      const r = result.getBoundingClientRect();
      c.cursor(
        Math.max(15, r.left + 28),
        Math.max(15, r.top + 28),
        c.reducedMotion() ? 0 : 500 * c.speed(),
      );
      await wait(c.reducedMotion() ? 100 : 550, c);
    }
  }
  c.phase('result');
}
