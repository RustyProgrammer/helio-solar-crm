import type { Target, TourStep, Workflow } from './domain';
import { today } from '../../shared/model';
import { createAssistantWorkflows } from '../assistant/workflows';

const target = (css: string): Target => ({ css });
const button = (text: string, scope?: string): Target => ({ css: 'button', text, scope });
const field = (label: string, scope?: string): Target => ({ label, scope });
const step = (
  title: string,
  explanation: string,
  t: Target,
  action: TourStep['action'] = { type: 'observe' },
): TourStep => ({ title, explanation, target: t, action });
const click = (title: string, explanation: string, t: Target) =>
  step(title, explanation, t, { type: 'click' });
const fill = (label: string, value: string, explanation: string, scope?: string) =>
  step(`Completăm: ${label}`, explanation, field(label, scope), { type: 'fill', value });
const select = (label: string, value: string, explanation: string, scope?: string) =>
  step(`Alegem: ${label}`, explanation, field(label, scope), { type: 'select', value });
const check = (label: string, explanation: string, checked = true, scope?: string) =>
  step(label, explanation, field(label, scope), { type: 'check', checked });
const close = () =>
  click(
    'Închidem fișa',
    'Informațiile sunt păstrate în copia temporară a demonstrației. Revenim la lista principală.',
    target('dialog[open] .modal-head button'),
  );
const nav = (path: string, title: string) =>
  click(
    title,
    'Cursorul arată opțiunea de navigare înainte de a schimba ecranul. Pe mobil, deschidem mai întâi meniul.',
    target(`.sidebar nav a[href="${path}"]`),
  );
const publish = () =>
  click(
    'Publicăm modificările',
    'Ciorna devine versiunea vizibilă pe site. În acest tur, publicarea este temporară și nu modifică datele tale.',
    button('Publică modificările'),
  );
const website = () =>
  click(
    'Vedem rezultatul pe website',
    'Deschidem site-ul și verificăm cum arată conținutul publicat.',
    target('.heading-actions a[href="/demo"]'),
  );

function requestSteps(): TourStep[] {
  return [
    click(
      'Începem din perspectiva clientului',
      'Clientul apasă „Descoperă soluția ta”. Pagina se deplasează către formularul de evaluare.',
      target('.hero-actions a[href="#contact"]'),
    ),
    fill(
      'Nume',
      'Ana Demo',
      'Completăm un nume fictiv, așa cum ar face un vizitator al site-ului.',
    ),
    fill('Telefon', '0700000000', 'Un număr demonstrativ. Nu se inițiază niciun apel.'),
    fill('Localitate', 'Brașov', 'Localitatea ajută firma să verifice zona în care poate instala.'),
    fill(
      'Email (opțional)',
      'ana@example.com',
      'Folosim o adresă rezervată exemplelor. Nu se trimite niciun email.',
    ),
    select(
      'Ce te interesează?',
      'Fotovoltaice + baterie',
      'Selectăm soluția dorită: producție și stocare de energie.',
    ),
    check(
      'Am înțeles că aceasta este o simulare cu date fictive.',
      'Bifăm confirmarea înainte de trimiterea formularului.',
    ),
    click(
      'Trimitem cererea demonstrativă',
      'Apăsarea creează o cerere în CRM-ul local. Urmărește mesajul de confirmare.',
      button('Solicită o evaluare demo'),
    ),
    step(
      'Clientul primește confirmarea',
      'Formularul a fost procesat. Butonul de mai jos ne permite să urmărim aceeași cerere în CRM.',
      target('.success-card'),
    ),
    click(
      'Trecem în CRM',
      'Deschidem panoul de cereri. Informațiile din formular sunt deja disponibile echipei.',
      target('.success-card a'),
    ),
    click(
      'Deschidem cererea Anei',
      'Numele, telefonul și serviciul au fost preluate automat, fără reintroducerea datelor.',
      { css: '.lead-card', text: 'Ana Demo' },
    ),
    step(
      'O cerere nouă, gata de preluat',
      'Sursa este Website, iar stadiul inițial este Nou. Un responsabil poate începe discuția.',
      target('.detail-contact'),
    ),
    close(),
  ];
}
function offerSteps(client = 'l3'): TourStep[] {
  return [
    click(
      'Construim o ofertă',
      'Pornim de la clientul din CRM și adăugăm configurația și prețurile de prezentare.',
      button('Ofertă nouă'),
    ),
    select(
      'Client',
      client,
      'Legăm oferta de fișa clientului. Astfel, oferta și lucrarea păstrează același istoric.',
    ),
    fill(
      'Soluție propusă',
      'Helio Hybrid 8 kWp + 10 kWh',
      'Denumirea explică soluția propusă. Valorile din demo sunt strict ilustrative.',
    ),
    fill(
      'Panouri și invertor (RON)',
      '24000',
      'Introducem componenta de producție. Totalul se recalculează pe loc.',
    ),
    fill('Baterie (RON)', '10000', 'Adăugăm stocarea, ca poziție distinctă în ofertă.'),
    fill(
      'Instalare și servicii (RON)',
      '4500',
      'Costurile serviciilor sunt afișate separat și incluse în total.',
    ),
    step(
      'Total transparent',
      'Suma componentelor este 38.500 RON. Clientul poate vedea clar din ce este formată oferta.',
      target('dialog[open] .quote-total'),
    ),
    click(
      'Salvăm oferta',
      'Oferta este creată ca ciornă. Se deschide documentul de prezentare.',
      button('Creează oferta'),
    ),
    click(
      'Simulăm trimiterea către client',
      'Stadiul devine Trimisă, iar cererea din CRM trece în Ofertă trimisă. Nu pleacă niciun email.',
      button('Simulează trimiterea'),
    ),
    click(
      'Clientul acceptă oferta',
      'Acceptarea demonstrativă marchează cererea Câștigat și creează o singură lucrare, fără dublarea datelor.',
      button('Simulează acceptarea'),
    ),
    step(
      'Oferta este acceptată',
      'Documentul arată noul stadiu. Următorul pas este organizarea montajului.',
      target('dialog[open] .quote-brand'),
    ),
    close(),
    nav('/admin/jobs', 'Deschidem instalările'),
    step(
      'Lucrarea este pregătită pentru planificare',
      'Noua lucrare apare cu stadiul De planificat, fără dată și echipă alocate încă.',
      { css: '.job-card', text: client === 'l3' ? 'Mihai Dobre' : 'Ana Demo' },
    ),
  ];
}
function installationSteps(name = 'Atelier Verde SRL'): TourStep[] {
  return [
    click(
      'Deschidem fișa lucrării',
      'Aici sunt reunite calendarul, echipa și etapele de execuție.',
      { css: '.job-card', text: name },
    ),
    fill('Data instalării', today(), 'Alegem o dată. Lucrarea va apărea și în calendarul echipei.'),
    select('Echipă', 'Echipa 01 · Alex & Vlad', 'Alocăm echipa care va merge la client.'),
    select(
      'Stadiul lucrării',
      'Programată',
      'Lucrarea are dată și echipă, deci poate fi programată.',
    ),
    select(
      'Stadiul lucrării',
      'În lucru',
      'Când începe montajul, actualizăm stadiul pentru întreaga echipă.',
    ),
    check('Evaluare tehnică finalizată', 'Confirmăm evaluarea amplasamentului.'),
    check('Echipamente confirmate', 'Confirmăm disponibilitatea echipamentelor.'),
    check('Montaj și verificări', 'Bifăm realizarea montajului și a verificărilor.'),
    check('Documente de predare', 'Încheiem lista prin pregătirea documentelor de predare.'),
    select(
      'Stadiul lucrării',
      'Finalizată',
      'Sistemul permite finalizarea doar după bifarea tuturor etapelor.',
    ),
    close(),
    click(
      'Filtrăm lucrările finalizate',
      'Firma poate separa lucrările încheiate de cele active.',
      button('Finalizată', '.filter-tabs'),
    ),
    step('Rezultatul este vizibil imediat', 'Fișa arată progresul complet și stadiul Finalizată.', {
      css: '.job-card',
      text: name,
    }),
  ];
}

export function createWorkflows(): Workflow[] {
  return [
    ...createAssistantWorkflows(),
    {
      id: 'site-discovery',
      category: 'Site',
      title: 'Descoperă site-ul de prezentare',
      summary: 'Soluții, portofoliu, proces și întrebări frecvente.',
      route: '/demo',
      steps: [
        step(
          'Prima impresie',
          'Mesajul principal explică beneficiul, iar îndemnul de contact este ușor de găsit.',
          target('.hero-copy'),
        ),
        click(
          'Explorăm soluțiile',
          'Navigarea duce direct la serviciile firmei.',
          target('.site-nav a[href="#solutii"]'),
        ),
        step(
          'Trei nevoi, trei soluții',
          'Panouri, baterii și soluții comerciale sunt prezentate separat, într-un limbaj accesibil.',
          target('.solution-card'),
        ),
        click(
          'Vedem exemple de proiecte',
          'Portofoliul prezintă configurații și localități. În demo, toate proiectele sunt fictive.',
          target('.site-nav a[href="#proiecte"]'),
        ),
        step(
          'Un proiect, explicat simplu',
          'Fiecare proiect arată tipul instalației și configurația. Conținutul poate fi schimbat din CMS.',
          target('.project-card'),
        ),
        click(
          'Înțelegem procesul',
          'Clientul vede pașii colaborării, de la prima discuție la suport.',
          target('.site-nav a[href="#proces"]'),
        ),
        step(
          'Pași ușor de urmărit',
          'Explicațiile scurte reduc incertitudinea înainte de solicitarea unei evaluări.',
          target('.steps'),
        ),
        click('Răspundem unei întrebări frecvente', 'Deschidem răspunsul fără să părăsim pagina.', {
          css: 'summary',
          text: 'Ce sistem mi se potrivește?',
        }),
        step(
          'Răspunsul apare pe loc',
          'Clientul înțelege că soluția se dimensionează după evaluarea tehnică.',
          target('details[open] p'),
        ),
      ],
    },
    {
      id: 'website-request',
      category: 'Site',
      title: 'De la formular la cerere în CRM',
      summary: 'Completare vizibilă, confirmare și preluare automată în CRM.',
      route: '/demo',
      steps: requestSteps(),
    },
    {
      id: 'dashboard',
      category: 'CRM',
      title: 'Privirea de ansamblu a afacerii',
      summary: 'Indicatori, priorități, distribuția cererilor și lucrări.',
      route: '/admin',
      steps: [
        step(
          'Ce necesită atenție astăzi',
          'Rezumatul zilei numără sarcinile scadente sau întârziate.',
          target('.dashboard-banner'),
        ),
        step(
          'Cereri, oferte și lucrări',
          'Indicatorii sunt calculați din datele CRM. Valoarea contractată nu reprezintă încasări.',
          target('.metric-grid'),
        ),
        step(
          'Următoarea acțiune',
          'Sarcinile sunt ordonate după termen, pentru a nu pierde contactul cu clienții.',
          target('.task-row'),
        ),
        click(
          'Finalizăm o sarcină',
          'Bifăm prima acțiune. Lista și rezumatul zilei se actualizează automat.',
          target('.task-check'),
        ),
        step(
          'Vedem distribuția cererilor',
          'Fiecare etapă arată câte cereri se află în acel punct al procesului.',
          target('.funnel'),
        ),
        step(
          'Știm ce urmează pe teren',
          'Lucrările active afișează data, echipa și configurația instalată.',
          target('.install-preview'),
        ),
      ],
    },
    {
      id: 'lead-management',
      category: 'CRM',
      title: 'Adaugă și gestionează un client',
      summary: 'Cerere manuală, responsabil, valoare, stadiu și notițe.',
      route: '/admin/leads',
      steps: [
        click(
          'Adăugăm o cerere telefonică',
          'Cererile pot fi introduse manual, nu doar primite prin website.',
          button('Cerere nouă'),
        ),
        fill('Nume', 'Roxana Demo', 'Creăm o fișă fictivă pentru o cerere primită telefonic.'),
        fill('Telefon', '0700000000', 'Păstrăm datele de contact în aceeași fișă.'),
        fill('Localitate', 'Sibiu', 'Localitatea ajută la planificarea vizitei.'),
        fill('Email', 'roxana@example.com', 'Adăugăm o adresă de exemplu.'),
        select('Serviciu', 'Fotovoltaice + baterie', 'Notăm nevoia principală a clientului.'),
        click(
          'Salvăm cererea',
          'Cererea apare în etapa Nou, cu sursa Manual.',
          button('Adaugă cererea'),
        ),
        click(
          'Deschidem fișa clientului',
          'Acum gestionăm discuția fără să căutăm informațiile în alte aplicații.',
          { css: '.lead-card', text: 'Roxana Demo' },
        ),
        select('Stadiu', 'Evaluare', 'După discuția inițială, mutăm cererea în etapa de evaluare.'),
        select('Responsabil', 'Diana Tudor', 'Stabilim persoana care va urmări cererea.'),
        fill(
          'Valoare estimată (RON)',
          '35000',
          'Înregistrăm o estimare internă, nu o ofertă finală.',
        ),
        fill(
          'Următoarea acțiune',
          'Programare vizită tehnică',
          'Lăsăm un pas concret, pentru ca discuția să continue.',
        ),
        fill(
          'Adaugă o notiță',
          'Clientul dorește baterie și evaluare la domiciliu.',
          'Notițele păstrează contextul discuției pentru colegi.',
        ),
        click(
          'Salvăm notița',
          'Informația intră în istoricul conversației.',
          button('Salvează notița'),
        ),
        step(
          'Istoricul rămâne lângă client',
          'Echipa vede ce s-a discutat și ce urmează.',
          target('.notes-list'),
        ),
        close(),
      ],
    },
    {
      id: 'pipeline',
      category: 'CRM',
      title: 'Caută, filtrează și exportă cereri',
      summary: 'Panou, listă, căutare, filtre și descărcare CSV.',
      route: '/admin/leads',
      steps: [
        step(
          'Procesul, organizat pe etape',
          'Panoul grupează cererile și arată valoarea estimată a fiecărei etape.',
          target('.kanban-column'),
        ),
        fill('Caută cereri', 'Mihai', 'Căutarea găsește instant clienți, localități și servicii.'),
        step(
          'Doar rezultatele relevante',
          'Cererea lui Mihai rămâne vizibilă; celelalte sunt filtrate.',
          target('.lead-card'),
        ),
        fill('Caută cereri', '', 'Golim căutarea pentru a vedea din nou toate cererile.'),
        select(
          'Filtrează stadiul',
          'Ofertă trimisă',
          'Izolăm clienții care așteaptă un răspuns la ofertă.',
        ),
        click(
          'Schimbăm în vizualizare listă',
          'Tabelul permite compararea rapidă a valorilor și responsabililor.',
          target('[aria-label="Vizualizare listă"]'),
        ),
        step(
          'Exportul respectă filtrul curent',
          'Butonul CSV descarcă doar rezultatele vizibile. Următorul pas descarcă un fișier cu date fictive.',
          target('[aria-label="Exportă cererile CSV"]'),
        ),
        click(
          'Descărcăm exemplul CSV',
          'Se descarcă helio-cereri-demo.csv. Fișierul conține doar datele demonstrative filtrate.',
          target('[aria-label="Exportă cererile CSV"]'),
        ),
        select('Filtrează stadiul', 'Toate', 'Revenim la toate cererile.'),
        click(
          'Revenim la panou',
          'Poți schimba între listă și panou în funcție de modul de lucru.',
          target('[aria-label="Vizualizare panou"]'),
        ),
      ],
    },
    {
      id: 'offers',
      category: 'CRM',
      title: 'Ofertă, acceptare și lucrare nouă',
      summary: 'Configurare, total, trimitere simulată și creare instalare.',
      route: '/admin/offers',
      steps: offerSteps(),
    },
    {
      id: 'offer-document',
      category: 'CRM',
      title: 'Documentul ofertei și exportul PDF',
      summary: 'Deschide oferta, verifică pozițiile și opțiunea de tipărire.',
      route: '/admin/offers',
      steps: [
        click(
          'Deschidem documentul',
          'Oferta păstrează clientul și configurația într-o prezentare unitară.',
          target('.offer-card'),
        ),
        step(
          'Poziții explicite',
          'Producția, stocarea și serviciile sunt detaliate separat.',
          target('.quote-lines'),
        ),
        step(
          'Un total ușor de înțeles',
          'Documentul arată totalul și precizează caracterul fictiv al ofertei.',
          target('.quote-total'),
        ),
        step(
          'Tipărire sau salvare PDF',
          'Acest buton deschide dialogul nativ al browserului, unde alegi imprimanta sau Salvează ca PDF. Îl indicăm fără a întrerupe turul cu o fereastră de sistem; îl poți folosi după ieșire.',
          { css: 'dialog[open] button', text: 'Tipărește / PDF' },
        ),
        close(),
      ],
    },
    {
      id: 'installations',
      category: 'CRM',
      title: 'Planifică și finalizează o instalare',
      summary: 'Dată, echipă, stadii și lista de verificare a lucrării.',
      route: '/admin/jobs',
      steps: installationSteps(),
    },
    {
      id: 'calendar',
      category: 'CRM',
      title: 'Calendar, sarcini și urmărirea clienților',
      summary: 'Creează o sarcină, bifeaz-o, redeschide-o și filtrează ziua.',
      route: '/admin/calendar',
      steps: [
        step(
          'Calendarul echipei',
          'Punctele verzi indică instalări, iar cele portocalii indică sarcini.',
          target('.calendar-grid'),
        ),
        click(
          'Adăugăm o sarcină',
          'Planificăm o revenire la client, cu termen și responsabilitate clară.',
          button('Sarcină nouă'),
        ),
        fill(
          'Ce trebuie făcut?',
          'Revino la Ana Demo',
          'Descriem acțiunea concretă, în locul unei note generale.',
        ),
        fill('Termen', today(), 'Alegem ziua de astăzi, pentru ca sarcina să apară în calendar.'),
        select('Client asociat', 'l1', 'Legăm sarcina de fișa unui client din CRM.'),
        click(
          'Salvăm sarcina',
          'Calendarul și lista primesc noua acțiune.',
          button('Salvează sarcina'),
        ),
        click(
          'Marcăm acțiunea ca terminată',
          'După ce am revenit la client, bifăm sarcina.',
          target('[aria-label="Finalizează: Revino la Ana Demo"]'),
        ),
        click(
          'Consultăm sarcinile încheiate',
          'Filtrul Finalizate păstrează istoricul activităților.',
          button('Finalizate', '.task-tabs'),
        ),
        click(
          'Redeschidem sarcina',
          'O acțiune bifată din greșeală poate fi redeschisă.',
          target('[aria-label="Redeschide: Revino la Ana Demo"]'),
        ),
        click(
          'Revenim la sarcinile deschise',
          'Sarcina este din nou disponibilă pentru echipă.',
          button('Deschise', '.task-tabs'),
        ),
        click(
          'Filtrăm ziua de astăzi',
          'Un click pe o zi arată sarcinile acelei zile și instalările planificate.',
          target('.calendar-day.today'),
        ),
        step(
          'O singură zi, toate programările',
          'Panoul de sub calendar arată instalările, iar lista din dreapta arată sarcinile.',
          target('.selected-day'),
        ),
        click(
          'Explorăm luna următoare',
          'Calendarul poate fi navigat înainte și înapoi.',
          target('[aria-label="Luna următoare"]'),
        ),
        click(
          'Revenim la luna precedentă',
          'Păstrăm contextul calendarului fără să pierdem sarcinile.',
          target('[aria-label="Luna precedentă"]'),
        ),
        click(
          'Revenim la vederea curentă',
          'Astăzi elimină filtrul de zi și readuce luna curentă.',
          button('Astăzi', '.calendar-controls'),
        ),
      ],
    },
    {
      id: 'cms-home',
      category: 'CMS',
      title: 'Editează și publică prima pagină',
      summary: 'Titlu, descriere, previzualizare și rezultat pe website.',
      route: '/admin/cms',
      steps: [
        fill(
          'Supratitlu',
          'VIITORUL ÎNCEPE CU ENERGIA TA.',
          'Actualizăm mesajul scurt afișat deasupra titlului.',
        ),
        fill(
          'Titlu principal',
          'Energie pentru casa ta.',
          'Titlul se schimbă în ciornă și în previzualizare, fără a modifica încă website-ul.',
        ),
        fill(
          'Descriere',
          'Panouri, baterii și o echipă alături de tine, de la evaluare la montaj.',
          'Scriem o descriere clară pentru potențialii clienți.',
        ),
        step(
          'Vedem schimbările înainte de publicare',
          'Previzualizarea urmărește ciorna. Publicarea este o acțiune separată.',
          target('.cms-preview'),
        ),
        step(
          'Ciorna nu este încă publică',
          'Indicatorul arată că există modificări nepublicate.',
          target('.cms-status'),
        ),
        publish(),
        website(),
        step(
          'Noul mesaj este pe site',
          'Titlul și descrierea apar în prima secțiune. La ieșirea din tur, restaurăm versiunea ta.',
          target('.hero-copy'),
        ),
      ],
    },
    {
      id: 'cms-portfolio',
      category: 'CMS',
      title: 'Adaugă și organizează portofoliul',
      summary: 'Proiect nou, editare, vizibilitate și publicare pe site.',
      route: '/admin/cms',
      steps: [
        click(
          'Deschidem portofoliul',
          'Fiecare proiect poate fi actualizat fără intervenție în cod.',
          button('Portofoliu', '.cms-tabs'),
        ),
        fill(
          'Titlu proiect',
          'Casa cu energie proprie',
          'Modificăm titlul unui proiect existent.',
          '.cms-project',
        ),
        fill('Localitate', 'Brașov', 'Actualizăm localitatea afișată.', '.cms-project'),
        fill(
          'Configurație',
          '10 kWp + 10 kWh',
          'Explicăm configurația instalației.',
          '.cms-project',
        ),
        check(
          'Vizibil pe website',
          'Ascundem temporar proiectul existent. Nu îl ștergem din CMS.',
          false,
          '.cms-project',
        ),
        click(
          'Adăugăm un proiect nou',
          'Deschidem formularul pentru un nou exemplu de lucrare.',
          button('Adaugă proiect'),
        ),
        fill(
          'Titlu',
          'Casa demonstrativă din Sibiu',
          'Un titlu scurt face proiectul ușor de recunoscut.',
          'dialog[open]',
        ),
        fill(
          'Localitate',
          'Sibiu',
          'Localitatea poate fi relevantă pentru vizitatorii din apropiere.',
          'dialog[open]',
        ),
        fill(
          'Configurație',
          '8 kWp + 10 kWh',
          'Introducem configurația exemplului.',
          'dialog[open]',
        ),
        select('Tip', 'Rezidențial', 'Încadrăm proiectul în tipul potrivit.', 'dialog[open]'),
        click(
          'Salvăm în ciornă',
          'Proiectul este vizibil în CMS și pregătit pentru publicare.',
          button('Adaugă în ciornă'),
        ),
        publish(),
        website(),
        step(
          'Portofoliul public este actualizat',
          'Noul exemplu apare în site. Proiectul ascuns din CMS nu este afișat.',
          { css: '.project-card', text: 'Casa demonstrativă din Sibiu' },
        ),
      ],
    },
    {
      id: 'cms-contact',
      category: 'CMS',
      title: 'Actualizează contactul și zona deservită',
      summary: 'Email de prezentare, localități și verificarea publicării.',
      route: '/admin/cms',
      steps: [
        click(
          'Deschidem datele de contact',
          'Firma își poate actualiza singură informațiile de prezentare.',
          button('Date de contact', '.cms-tabs'),
        ),
        fill(
          'Email de prezentare',
          'contact@helio.example',
          'Folosim un email fictiv pentru această prezentare.',
        ),
        fill(
          'Zone deservite',
          'Brașov · Sibiu · Mureș',
          'Ajustăm lista regiunilor în care firma lucrează.',
        ),
        publish(),
        website(),
        step(
          'Emailul actualizat este vizibil',
          'Datele de contact apar în secțiunea de solicitare a evaluării.',
          target('.contact-email'),
        ),
      ],
    },
    {
      id: 'cms-discard',
      category: 'CMS',
      title: 'Renunță la o ciornă fără să schimbi site-ul',
      summary: 'Modificare nepublicată și revenire la versiunea publicată.',
      route: '/admin/cms',
      steps: [
        fill(
          'Titlu principal',
          'O variantă pe care o testăm',
          'Experimentăm cu un titlu nou, fără să îl publicăm.',
        ),
        step(
          'Verificăm noua variantă',
          'Previzualizarea arată ciorna; site-ul public păstrează titlul anterior.',
          target('.cms-preview'),
        ),
        click(
          'Revenim la conținutul publicat',
          'Butonul înlocuiește ciorna cu ultima versiune publicată.',
          button('Revino la conținutul publicat'),
        ),
        step(
          'Ciorna și site-ul sunt din nou sincronizate',
          'Indicatorul Conținut la zi confirmă revenirea.',
          target('.cms-status'),
        ),
      ],
    },
    {
      id: 'reset',
      category: 'CRM',
      title: 'Resetează demo-ul pentru o prezentare nouă',
      summary: 'Confirmare, anulare și revenire la exemplele inițiale.',
      route: '/admin',
      steps: [
        click(
          'Deschidem resetarea',
          'Într-o prezentare obișnuită, resetarea readuce toate exemplele. Acest tur folosește doar copia temporară.',
          button('Resetează demo-ul'),
        ),
        step(
          'Confirmarea previne resetarea accidentală',
          'Dialogul explică exact ce va fi înlocuit.',
          target('dialog[open] p'),
        ),
        click(
          'Putem anula',
          'Anularea închide dialogul fără modificări.',
          button('Anulează', 'dialog[open]'),
        ),
        click(
          'Reluăm resetarea',
          'Deschidem din nou dialogul pentru a demonstra confirmarea.',
          button('Resetează demo-ul'),
        ),
        click(
          'Confirmăm revenirea la exemple',
          'Copia demonstrativă revine la datele inițiale. Datele tale de dinaintea turului rămân protejate.',
          button('Resetează toate datele'),
        ),
        step(
          'Pregătit pentru o nouă prezentare',
          'Indicatorii și sarcinile revin la exemplele inițiale.',
          target('.metric-grid'),
        ),
      ],
    },
    {
      id: 'full-workflow',
      category: 'Flux complet',
      title: 'De la primul click la instalarea finalizată',
      summary: 'Parcurge experiența clientului și munca echipei, cap-coadă.',
      route: '/demo',
      steps: [
        ...requestSteps(),
        nav('/admin/offers', 'Pregătim oferta pentru Ana'),
        ...offerSteps('Ana Demo'),
        ...installationSteps('Ana Demo'),
      ],
    },
  ];
}
