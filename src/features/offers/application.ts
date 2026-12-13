import type { DemoState } from '../../shared/model';
import { offerTotal } from './domain';
/** Pure use case: accepting an offer atomically updates the pipeline and creates one job. */
export function acceptOffer(state: DemoState, id: string, newJobId: string): DemoState {
  const offer = state.offers.find((o) => o.id === id);
  if (!offer || offer.status !== 'Trimisă') return state;
  const lead = state.leads.find((l) => l.id === offer.leadId);
  if (!lead) return state;
  return {
    ...state,
    offers: state.offers.map((o) => (o.id === id ? { ...o, status: 'Acceptată' } : o)),
    leads: state.leads.map((l) =>
      l.id === lead.id ? { ...l, stage: 'Câștigat', value: offerTotal(offer) } : l,
    ),
    jobs: state.jobs.some((j) => j.leadId === lead.id)
      ? state.jobs
      : [
          ...state.jobs,
          {
            id: newJobId,
            leadId: lead.id,
            name: lead.name,
            city: lead.city,
            system: offer.system,
            date: '',
            team: 'Neatribuită',
            status: 'De planificat',
            checks: [false, false, false, false],
          },
        ],
  };
}
