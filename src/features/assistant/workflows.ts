import type { Workflow, TourStep } from '../walkthrough/domain';
import { useCases } from './domain';

const observe = (title: string, explanation: string, css: string): TourStep => ({
  title,
  explanation,
  target: { css },
  action: { type: 'observe' },
});
const click = (title: string, explanation: string, css: string): TourStep => ({
  title,
  explanation,
  target: { css },
  action: { type: 'click' },
});
const response = '.assistant-message:last-of-type';
export function createAssistantWorkflows(): Workflow[] {
  return useCases.map((c) => {
    const steps: TourStep[] = [
      observe(
        'Un asistent demonstrativ, fără conexiune AI',
        'Datele sunt citite local. Răspunsurile și acțiunile sunt scenarii controlate pentru prezentare; sursele rămân verificabile.',
        '.assistant-disclosure',
      ),
    ];
    if (c.id === 'client' || c.id === 'followup')
      steps.push({
        title: 'Alegem clientul',
        explanation:
          'Selectăm Mihai Dobre. Chatul va folosi fișa, ofertele și sarcinile acestui client.',
        target: { label: 'Client pentru asistent' },
        action: { type: 'select', value: 'l3' },
      });
    if (c.id === 'cms')
      steps.push({
        title: 'Alegem tonul textului',
        explanation:
          'Selectăm o variantă caldă și apropiată. În demo, cele două tonuri au șabloane distincte.',
        target: { label: 'Ton pentru CMS' },
        action: { type: 'select', value: 'warm' },
      });
    steps.push(
      {
        title: 'Scriem întrebarea',
        explanation: c.description,
        target: { label: 'Mesaj pentru asistent' },
        action: { type: 'fill', value: c.prompt },
      },
      click(
        'Trimitem mesajul',
        'Chatul pregătește un răspuns pe baza datelor curente din copia temporară a turului.',
        '.assistant-composer button[type="submit"]',
      ),
      observe(
        'Citirea răspunsului',
        c.id === 'report' || c.id === 'summary'
          ? 'Indicatorii sunt calculați din datele CRM. Valoarea estimată și ofertele trimise nu sunt prezentate ca încasări.'
          : 'Răspunsul explică situația folosind datele locale. Citește rezultatul înainte de următorul pas.',
        `${response} .assistant-answer h2`,
      ),
      click(
        'Verificăm sursele',
        'Deschidem dovezile folosite pentru răspuns. Acesta este comportamentul demonstrativ al unei experiențe RAG.',
        `${response} .assistant-sources summary`,
      ),
      observe(
        'Datele din spatele răspunsului',
        'Fiecare sursă include un extras din CRM sau CMS și acces către modulul de origine. Nu există documente externe inventate.',
        `${response} .assistant-source-list`,
      ),
    );
    if (c.id === 'report')
      steps.push(
        click(
          'Descărcăm raportul',
          'Salvăm un fișier text cu indicatorii, explicațiile și sursele acestui răspuns.',
          `${response} .assistant-download`,
        ),
      );
    if (c.id === 'followup' || c.id === 'cms') {
      steps.push(
        observe(
          'Revizuim propunerea',
          c.id === 'followup'
            ? 'Previzualizăm titlul și data sarcinii. Mesajul către client este doar un exemplu și nu se trimite.'
            : 'Previzualizăm titlul și descrierea. Aplicarea schimbă doar ciorna; site-ul publicat rămâne neschimbat.',
          `${response} .assistant-action-preview`,
        ),
        click(
          'Confirmăm acțiunea propusă',
          'Acțiunea este executată numai după confirmare. În afara turului, modificarea rămâne în acest browser.',
          `${response} .assistant-action-buttons .dark`,
        ),
        observe(
          'Verificăm rezultatul acțiunii',
          'Confirmarea arată exact ce s-a modificat. Același răspuns nu poate executa acțiunea a doua oară.',
          `${response} .assistant-outcome`,
        ),
        click(
          'Deschidem rezultatul în aplicație',
          'Urmărim legătura dintre conversație și modulul de lucru.',
          `${response} .assistant-result-link`,
        ),
      );
      if (c.id === 'cms')
        steps.push(
          observe(
            'Ciorna este pregătită pentru revizuire',
            'Textul sugerat apare în previzualizarea CMS. Publicarea rămâne o decizie separată.',
            '.cms-preview',
          ),
        );
      else
        steps.push({
          title: 'Sarcina este în calendar',
          explanation:
            'Follow-up-ul pentru Mihai este vizibil în lista sarcinilor. La oprirea acestui tur se restaurează datele inițiale.',
          target: { css: '.task-row', text: 'Follow-up · Mihai Dobre' },
          action: { type: 'observe' },
        });
    }
    return {
      id: `assistant-${c.id}`,
      title: `Asistent · ${c.label}`,
      summary: c.description,
      category: 'Asistent AI',
      route: '/admin/assistant',
      steps,
    };
  });
}
