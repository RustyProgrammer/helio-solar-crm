export interface Task {
  id: string;
  title: string;
  leadId: string;
  date: string;
  done: boolean;
}
export interface Job {
  id: string;
  leadId: string;
  name: string;
  city: string;
  system: string;
  date: string;
  team: string;
  status: 'De planificat' | 'Programată' | 'În lucru' | 'Finalizată';
  checks: boolean[];
}
export const jobChecks = [
  'Evaluare tehnică finalizată',
  'Echipamente confirmate',
  'Montaj și verificări',
  'Documente de predare',
];
