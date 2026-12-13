/** Declarative scripts contain no DOM, React or storage dependencies. */
export interface Target {
  css?: string;
  text?: string;
  label?: string;
  scope?: string;
}
export type TourAction =
  | { type: 'observe' }
  | { type: 'click' }
  | { type: 'fill'; value: string }
  | { type: 'select'; value: string }
  | { type: 'check'; checked: boolean };
export interface TourStep {
  title: string;
  explanation: string;
  target: Target;
  action: TourAction;
}
export interface Workflow {
  id: string;
  title: string;
  summary: string;
  category: 'Site' | 'CRM' | 'CMS' | 'Flux complet' | 'Asistent AI';
  route: string;
  steps: TourStep[];
}
export interface FocusBox {
  left: number;
  top: number;
  width: number;
  height: number;
}
export type Phase =
  'ready' | 'explaining' | 'moving' | 'clicking' | 'typing' | 'result' | 'complete' | 'error';
