export const stages = [
  'Nou',
  'Contactat',
  'Evaluare',
  'Ofertă trimisă',
  'Câștigat',
  'Pierdut',
] as const;
export type Stage = (typeof stages)[number];
export interface Lead {
  id: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  service: string;
  stage: Stage;
  value: number;
  owner: string;
  source: string;
  createdAt: string;
  nextAction: string;
  notes: string[];
}
export function createLead(
  input: Pick<Lead, 'name' | 'email' | 'phone' | 'city' | 'service'>,
  now = new Date(),
): Lead {
  if (!input.name.trim() || !input.city.trim() || !/^[+\d\s()-]{7,20}$/.test(input.phone))
    throw new Error('Completează numele, localitatea și un telefon valid.');
  if (input.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email))
    throw new Error('Adresa de email nu este validă.');
  return {
    ...input,
    name: input.name.trim(),
    city: input.city.trim(),
    id: crypto.randomUUID(),
    stage: 'Nou',
    value: 0,
    owner: 'Alex Marin',
    source: 'Website',
    createdAt: now.toISOString(),
    nextAction: 'Contactează clientul pentru o discuție inițială',
    notes: [],
  };
}
