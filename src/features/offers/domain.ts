export interface Offer {
  id: string;
  leadId: string;
  system: string;
  panels: number;
  battery: number;
  installation: number;
  status: 'Ciornă' | 'Trimisă' | 'Acceptată';
  createdAt: string;
}
export const offerTotal = (o: Offer) => o.panels + o.battery + o.installation;
