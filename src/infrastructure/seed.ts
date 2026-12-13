import type { DemoState } from '../shared/model';
import type { Stage } from '../features/leads/domain';
export function seedState(): DemoState {
  const day = (offset: number) => {
    const d = new Date();
    d.setDate(d.getDate() + offset);
    return d.toLocaleDateString('sv-SE');
  };
  const rows: [string, string, Stage, number, string][] = [
    ['Andrei Popescu', 'Brașov', 'Nou', 32000, 'Fotovoltaice + baterie'],
    ['Elena Ionescu', 'Săcele', 'Evaluare', 24000, 'Sistem fotovoltaic'],
    ['Mihai Dobre', 'Sibiu', 'Ofertă trimisă', 38500, 'Fotovoltaice + baterie'],
    ['Ioana Radu', 'Ghimbav', 'Contactat', 28000, 'Sistem fotovoltaic'],
    ['Atelier Verde SRL', 'Brașov', 'Câștigat', 76000, 'Sistem comercial'],
    ['Cristian Pavel', 'Râșnov', 'Ofertă trimisă', 12500, 'Baterie de stocare'],
    ['Maria Stan', 'Făgăraș', 'Câștigat', 31500, 'Fotovoltaice + baterie'],
    ['Radu Enache', 'Predeal', 'Pierdut', 22000, 'Sistem fotovoltaic'],
  ];
  const content = {
    eyebrow: 'ENERGIE BUNĂ. ÎNCEPE ACASĂ.',
    headline: 'Mai mult soare.\nMai multă libertate.',
    description:
      'Transformăm energia soarelui într-un lucru simplu: o casă pregătită pentru viitor. De la prima conversație până la ultimul panou.',
    email: 'salut@helio.example',
    area: 'Brașov · Sibiu · Covasna',
    projects: [
      {
        id: 'p1',
        title: 'O casă. Un nou început.',
        location: 'Brașov',
        power: '8 kWp + 10 kWh',
        type: 'Rezidențial',
        visible: true,
      },
      {
        id: 'p2',
        title: 'Energie pentru idei mari.',
        location: 'Sibiu',
        power: '30 kWp',
        type: 'Comercial',
        visible: true,
      },
      {
        id: 'p3',
        title: 'Soarele rămâne și seara.',
        location: 'Râșnov',
        power: '6 kWp + 5 kWh',
        type: 'Stocare',
        visible: true,
      },
    ],
  };
  return {
    version: 1,
    leads: rows.map(([name, city, stage, value, service], i) => ({
      id: `l${i + 1}`,
      name,
      city,
      stage,
      value,
      service,
      email: `client${i + 1}@example.com`,
      phone: '07xx xxx xxx',
      owner: i % 2 ? 'Diana Tudor' : 'Alex Marin',
      source: i % 3 ? 'Recomandare' : 'Website',
      createdAt: day(-i) + 'T09:00:00',
      nextAction: stage === 'Câștigat' ? 'Pregătire lucrare' : 'Revino cu detalii despre soluție',
      notes: ['Fișă demonstrativă. Date și valori fictive.'],
    })),
    content,
    draft: structuredClone(content),
    tasks: [
      { id: 't1', title: 'Discuție inițială cu Andrei', leadId: 'l1', date: day(0), done: false },
      { id: 't2', title: 'Confirmă vizita la Elena', leadId: 'l2', date: day(0), done: false },
      { id: 't3', title: 'Revino la oferta lui Mihai', leadId: 'l3', date: day(-1), done: false },
      {
        id: 't4',
        title: 'Verifică echipamentele pentru Atelier Verde',
        leadId: 'l5',
        date: day(1),
        done: false,
      },
    ],
    offers: [
      {
        id: 'OF-001',
        leadId: 'l3',
        system: 'Helio Hybrid 8 kWp',
        panels: 23000,
        battery: 11000,
        installation: 4500,
        status: 'Trimisă',
        createdAt: day(-2),
      },
      {
        id: 'OF-002',
        leadId: 'l6',
        system: 'Baterie 10 kWh',
        panels: 0,
        battery: 10500,
        installation: 2000,
        status: 'Trimisă',
        createdAt: day(-1),
      },
    ],
    jobs: [
      {
        id: 'j1',
        leadId: 'l5',
        name: 'Atelier Verde SRL',
        city: 'Brașov',
        system: '30 kWp · Comercial',
        date: day(2),
        team: 'Echipa 01 · Alex & Vlad',
        status: 'Programată',
        checks: [true, true, false, false],
      },
      {
        id: 'j2',
        leadId: 'l7',
        name: 'Maria Stan',
        city: 'Făgăraș',
        system: '6 kWp + baterie 5 kWh',
        date: day(0),
        team: 'Echipa 02 · Radu & Dan',
        status: 'În lucru',
        checks: [true, true, true, false],
      },
    ],
  };
}
