import type { DemoState } from '../../shared/model';
import { money } from '../../shared/model';
import { offerTotal } from '../offers/domain';
import { jobChecks } from '../operations/domain';
import { draftBaseline, leadBaseline } from './application';
import type { AssistantGateway, AssistantReply, AssistantRequest, Intent, Source } from './domain';

const normalize = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
const nextDay = (date: string) => {
  const d = new Date(date + 'T12:00:00');
  d.setDate(d.getDate() + 1);
  return d.toLocaleDateString('sv-SE');
};
const leadSource = (l: DemoState['leads'][number]): Source => ({
  id: `lead-${l.id}`,
  label: `Cerere · ${l.name}`,
  route: '/admin/leads',
  excerpt: `${l.city} · ${l.service}\nStadiu: ${l.stage} · Responsabil: ${l.owner}\nValoare estimată: ${money(l.value)}\nPas următor: ${l.nextAction}\nNotițe: ${l.notes.join(' | ') || 'Nicio notiță.'}`,
});
const offerSource = (o: DemoState['offers'][number]): Source => ({
  id: `offer-${o.id}`,
  label: `Ofertă · ${o.id}`,
  route: '/admin/offers',
  excerpt: `${o.system} · ${o.status}\nPanouri ${money(o.panels)} + baterie ${money(o.battery)} + montaj ${money(o.installation)} = ${money(offerTotal(o))}`,
});
const taskSource = (t: DemoState['tasks'][number]): Source => ({
  id: `task-${t.id}`,
  label: `Sarcină · ${t.title}`,
  route: '/admin/calendar',
  excerpt: `${t.date} · ${t.done ? 'Finalizată' : 'Deschisă'}`,
});
const jobSource = (j: DemoState['jobs'][number]): Source => ({
  id: `job-${j.id}`,
  label: `Instalare · ${j.name}`,
  route: '/admin/jobs',
  excerpt: `${j.status} · ${j.date || 'Fără dată'} · ${j.team || 'Fără echipă'}\n${jobChecks.map((label, i) => `${j.checks[i] ? 'Bifat' : 'Nebifat'}: ${label}`).join('\n')}`,
});

function detectIntent(prompt: string): Intent | undefined {
  const p = normalize(prompt);
  if (/cms|titlu|descriere.*site/.test(p)) return 'cms';
  if (/follow.?up|revenire.*client/.test(p)) return 'followup';
  if (/raport/.test(p)) return 'report';
  if (/prioritat|sarcini.*azi/.test(p)) return 'priorities';
  if (/instalar|lucrari/.test(p)) return 'installations';
  if (/fisa clientului selectat/.test(p)) return 'client';
  if (/rezumatul afacerii|rezumat.*business/.test(p)) return 'summary';
}

export class DemoAssistantGateway implements AssistantGateway {
  respond(request: AssistantRequest, state: DemoState, date: string): AssistantReply {
    const p = normalize(request.prompt);
    const named = state.leads.find((l) => p.includes(normalize(l.name)));
    const intent = request.intent ?? detectIntent(request.prompt) ?? (named ? 'client' : undefined);
    const lead = named ?? state.leads.find((l) => l.id === request.leadId);
    const open = state.leads.filter((l) => !['Câștigat', 'Pierdut'].includes(l.stage));
    const sent = state.offers.filter((o) => o.status === 'Trimisă');
    const jobs = state.jobs.filter((j) => j.status !== 'Finalizată');
    const overdue = state.tasks.filter((t) => !t.done && t.date < date);
    const due = state.tasks.filter((t) => !t.done && t.date === date);
    const metrics = [
      { label: 'Cereri active', value: String(open.length) },
      {
        label: 'Valoare estimată în pipeline',
        value: money(open.reduce((n, l) => n + l.value, 0)),
      },
      {
        label: 'Oferte trimise',
        value: `${sent.length} · ${money(sent.reduce((n, o) => n + offerTotal(o), 0))}`,
      },
      { label: 'Lucrări active', value: String(jobs.length) },
    ];
    if (intent === 'summary' || intent === 'report') {
      const text = `La ${date}: ${state.leads.length} cereri în total, dintre care ${open.length} active, ${state.leads.filter((l) => l.stage === 'Câștigat').length} câștigate și ${state.leads.filter((l) => l.stage === 'Pierdut').length} pierdute.\n${overdue.length} sarcini restante și ${due.length} scadente astăzi. Sunt ${jobs.length} instalări nefinalizate.\nValorile din pipeline sunt estimări, iar ofertele trimise nu reprezintă încasări. Nu există date despre plăți în acest demo.`;
      const sources = [
        ...state.leads.map(leadSource),
        ...state.offers.map(offerSource),
        ...state.tasks.map(taskSource),
        ...state.jobs.map(jobSource),
      ];
      return {
        title:
          intent === 'report' ? 'Raport comercial · situația curentă' : 'Afacerea ta, pe scurt',
        text,
        metrics,
        sources,
        ...(intent === 'report'
          ? {
              report: `HELIO · RAPORT DEMONSTRATIV\nInstantaneu: ${date}\n\n${metrics.map((m) => `${m.label}: ${m.value}`).join('\n')}\n\n${text}\n\nSURSE LOCALE\n${sources.map((s) => `${s.label}\n${s.excerpt}`).join('\n\n')}\n\nCalcul local pe date fictive. Fără model AI, fără încasări verificate.`,
            }
          : {}),
      };
    }
    if (intent === 'priorities') {
      const tasks = [...overdue, ...due].sort((a, b) => a.date.localeCompare(b.date));
      const todayJobs = jobs.filter((j) => j.date === date);
      return {
        title: 'Ce merită atenția echipei astăzi',
        text: [
          tasks.length
            ? tasks
                .map((t) => `${t.date < date ? 'Restantă' : 'Astăzi'}: ${t.title} (${t.date}).`)
                .join('\n')
            : 'Nicio sarcină deschisă restantă sau scadentă astăzi.',
          todayJobs.length
            ? todayJobs
                .map((j) => `Instalare astăzi: ${j.name} · ${j.team} · ${j.status}.`)
                .join('\n')
            : 'Nicio instalare activă programată astăzi.',
          'Ordinea este calculată după scadență. Verifică situația cu echipa înainte de a schimba planificarea.',
        ].join('\n\n'),
        sources: [...tasks.map(taskSource), ...todayJobs.map(jobSource)],
      };
    }
    if (intent === 'installations')
      return {
        title: 'Pregătirea instalărilor active',
        text: jobs.length
          ? jobs
              .map((j) => {
                const missing = jobChecks.filter((_, i) => !j.checks[i]);
                return `${j.name} · ${j.status}\n${j.date || 'Dată de stabilit'} · ${j.team || 'Echipă de atribuit'}\n${missing.length ? `De verificat: ${missing.join('; ')}.` : 'Toate verificările sunt bifate; stadiul lucrării se confirmă separat.'}`;
              })
              .join('\n\n')
          : 'Nu există instalări active.',
        sources: jobs.map(jobSource),
      };
    if (intent === 'cms') {
      const headline =
        request.tone === 'warm'
          ? 'Soarele, mai aproape de casa ta.'
          : 'Energie solară. Un plan clar.';
      const description =
        request.tone === 'warm'
          ? `Te ajutăm să descoperi o soluție fotovoltaică potrivită casei tale, în ${state.draft.area}. Începem cu o conversație, continuăm cu evaluarea și explicăm fiecare etapă a instalării.`
          : `Soluții fotovoltaice în ${state.draft.area}. Evaluăm nevoile proiectului, pregătim o ofertă clară și planificăm instalarea împreună cu tine.`;
      return {
        title: 'Propunere pentru pagina principală',
        text: `Ton: ${request.tone === 'warm' ? 'cald și apropiat' : 'clar și direct'}.\nText demonstrativ bazat pe zona din ciorna CMS. Nu promite economii sau performanțe neverificate.`,
        sources: [
          {
            id: 'cms-draft',
            label: 'CMS · ciorna paginii principale',
            route: '/admin/cms',
            excerpt: `Titlu: ${state.draft.headline}\nDescriere: ${state.draft.description}\nZona: ${state.draft.area}`,
          },
        ],
        action: { kind: 'draft', headline, description, baseline: draftBaseline(state) },
      };
    }
    if ((intent === 'client' || intent === 'followup') && lead) {
      const offers = state.offers.filter((o) => o.leadId === lead.id);
      const tasks = state.tasks.filter((t) => t.leadId === lead.id);
      const installations = state.jobs.filter((j) => j.leadId === lead.id);
      const sources = [
        leadSource(lead),
        ...offers.map(offerSource),
        ...tasks.map(taskSource),
        ...installations.map(jobSource),
      ];
      if (intent === 'followup')
        return {
          title: `Follow-up pentru ${lead.name}`,
          text: `Mesaj de exemplu, fără trimitere:\n„Bună ziua! Revenim pentru a discuta despre ${lead.service.toLocaleLowerCase('ro')}. Putem stabili împreună următorul pas pentru proiectul din ${lead.city}?”\n\nPasul înregistrat în CRM: ${lead.nextAction}. Confirmarea de mai jos creează doar o sarcină în calendar.`,
          sources,
          action: {
            kind: 'task',
            leadId: lead.id,
            title: `Follow-up · ${lead.name}`,
            date: nextDay(date),
            baseline: leadBaseline(state, lead.id),
          },
        };
      return {
        title: `Fișa clientului · ${lead.name}`,
        text: `${lead.city} · ${lead.service}\nStadiu: ${lead.stage}. Responsabil: ${lead.owner}.\nValoare estimată: ${money(lead.value)}.\nPas următor: ${lead.nextAction}.\n\nNotițe CRM:\n${lead.notes.join('\n') || 'Nu sunt notițe.'}\n\nOferte: ${offers.length ? offers.map((o) => `${o.id} (${o.status}, ${money(offerTotal(o))})`).join('; ') : 'Nicio ofertă'}.\nSarcini deschise: ${tasks.filter((t) => !t.done).length}. Instalări asociate: ${installations.length}.`,
        sources,
      };
    }
    return {
      title: 'Alege un scenariu demonstrativ',
      text: 'Acest chat nu este conectat la un model AI și nu răspunde liber la orice întrebare. Încearcă „Arată-mi rezumatul afacerii”, „Care sunt prioritățile de azi?”, „Pregătește un raport comercial” sau alege un scenariu din listă. Pentru fișa unui client, selectează-l sau scrie numele complet existent în CRM. Nu am executat nicio acțiune.',
      sources: [],
    };
  }
}
