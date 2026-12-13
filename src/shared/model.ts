import type { Lead } from '../features/leads/domain';
import type { SiteContent } from '../features/content/domain';
import type { Job, Task } from '../features/operations/domain';
import type { Offer } from '../features/offers/domain';
export interface DemoState {
  version: 1;
  leads: Lead[];
  tasks: Task[];
  jobs: Job[];
  offers: Offer[];
  content: SiteContent;
  draft: SiteContent;
}
export interface DemoRepository {
  load(): DemoState | null;
  save(state: DemoState): boolean;
  clear(): void;
}
export const money = (value: number) =>
  new Intl.NumberFormat('ro-RO', {
    style: 'currency',
    currency: 'RON',
    maximumFractionDigits: 0,
  }).format(value);
export const today = () => new Date().toLocaleDateString('sv-SE');
export const dateLabel = (date: string) =>
  new Date(date + 'T12:00:00').toLocaleDateString('ro-RO', { day: 'numeric', month: 'short' });
