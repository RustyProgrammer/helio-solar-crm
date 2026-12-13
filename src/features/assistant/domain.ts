import type { DemoState } from '../../shared/model';

export type Intent =
  'summary' | 'client' | 'priorities' | 'report' | 'installations' | 'followup' | 'cms';
export type Tone = 'direct' | 'warm';
export interface AssistantRequest {
  prompt: string;
  leadId: string;
  tone: Tone;
  intent?: Intent;
}
export interface Source {
  id: string;
  label: string;
  excerpt: string;
  route: string;
}
export type ProposedAction =
  | {
      kind: 'task';
      leadId: string;
      title: string;
      date: string;
      baseline: string;
    }
  | {
      kind: 'draft';
      headline: string;
      description: string;
      baseline: string;
    };
export interface AssistantReply {
  title: string;
  text: string;
  sources: Source[];
  metrics?: { label: string; value: string }[];
  action?: ProposedAction;
  report?: string;
}
/** A future AI adapter can implement this port. The demo has no model or network dependency. */
export interface AssistantGateway {
  respond(request: AssistantRequest, state: DemoState, date: string): AssistantReply;
}
export const useCases: { id: Intent; label: string; prompt: string; description: string }[] = [
  {
    id: 'summary',
    label: 'Rezumatul afacerii',
    prompt: 'Arată-mi rezumatul afacerii.',
    description: 'Cereri, oferte și lucrări, într-o privire.',
  },
  {
    id: 'client',
    label: 'Fișa unui client',
    prompt: 'Rezumă fișa clientului selectat.',
    description: 'Context din cereri, notițe, oferte și sarcini.',
  },
  {
    id: 'priorities',
    label: 'Prioritățile zilei',
    prompt: 'Care sunt prioritățile de azi?',
    description: 'Sarcini scadente și lucrări programate.',
  },
  {
    id: 'report',
    label: 'Raport comercial',
    prompt: 'Pregătește un raport comercial.',
    description: 'Indicatori calculați și raport descărcabil.',
  },
  {
    id: 'installations',
    label: 'Verifică instalările',
    prompt: 'Ce mai lipsește la instalările active?',
    description: 'Pașii nebifați și planificarea echipelor.',
  },
  {
    id: 'followup',
    label: 'Pregătește follow-up',
    prompt: 'Pregătește un follow-up pentru clientul selectat.',
    description: 'Mesaj de exemplu și sarcină de confirmat.',
  },
  {
    id: 'cms',
    label: 'Redactează pentru CMS',
    prompt: 'Propune un titlu și o descriere pentru site.',
    description: 'Două tonuri de comunicare; salvează în ciornă.',
  },
];
