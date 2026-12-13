import {
  createContext,
  useContext,
  useState,
  useEffect,
  useRef,
  useCallback,
  type ReactNode,
} from 'react';
import type { DemoRepository, DemoState } from '../shared/model';
import { LocalDemoRepository } from '../infrastructure/localRepository';
import { seedState } from '../infrastructure/seed';
import type { Lead } from '../features/leads/domain';
import { createLead } from '../features/leads/domain';
import { validateContent } from '../features/content/domain';
import { acceptOffer as acceptOfferUseCase } from '../features/offers/application';
interface Context {
  state: DemoState;
  update: (fn: (s: DemoState) => DemoState) => void;
  addLead: (data: Parameters<typeof createLead>[0]) => Lead;
  acceptOffer: (id: string) => void;
  publish: () => void;
  reset: () => void;
  notice: string;
  toast: (s: string) => void;
  storageOk: boolean;
  presenting: boolean;
  presentationRevision: number;
  beginPresentation: () => void;
  endPresentation: () => void;
}
const DemoContext = createContext<Context | null>(null);
const defaultRepository = new LocalDemoRepository();
export function DemoProvider({
  children,
  repository = defaultRepository,
}: {
  children: ReactNode;
  repository?: DemoRepository;
}) {
  const [state, setState] = useState(() => repository.load() || seedState());
  const [notice, toast] = useState('');
  const [storageOk, setStorageOk] = useState(true);
  const [presenting, setPresenting] = useState(false);
  const [presentationRevision, setPresentationRevision] = useState(0);
  const snapshot = useRef<DemoState | null>(null);
  useEffect(() => {
    if (!presenting) setStorageOk(repository.save(state));
  }, [state, repository, presenting]);
  const beginPresentation = useCallback(() => {
    if (!snapshot.current) snapshot.current = structuredClone(state);
    setPresenting(true);
    setState(seedState());
    setPresentationRevision((n) => n + 1);
    toast('');
  }, [state]);
  const endPresentation = useCallback(() => {
    if (snapshot.current) setState(snapshot.current);
    snapshot.current = null;
    setPresenting(false);
    setPresentationRevision((n) => n + 1);
    toast('');
  }, []);
  const update = (fn: (s: DemoState) => DemoState) => setState(fn);
  const addLead = (data: Parameters<typeof createLead>[0]) => {
    const lead = createLead(data);
    update((s) => ({ ...s, leads: [lead, ...s.leads] }));
    return lead;
  };
  const acceptOffer = (id: string) => {
    const newJobId = crypto.randomUUID();
    update((s) => acceptOfferUseCase(s, id, newJobId));
    toast('Oferta a fost acceptată în demo. Lucrarea este disponibilă în Instalări.');
  };
  const publish = () => {
    validateContent(state.draft);
    update((s) => ({ ...s, content: structuredClone(s.draft) }));
    toast('Conținut publicat în acest browser. Deschide site-ul pentru previzualizare.');
  };
  const reset = () => {
    if (!presenting) repository.clear();
    const next = seedState();
    setState(next);
    if (!presenting) setStorageOk(repository.save(next));
    toast('Demo-ul a fost resetat la datele inițiale.');
  };
  return (
    <DemoContext.Provider
      value={{
        state,
        update,
        addLead,
        acceptOffer,
        publish,
        reset,
        notice,
        toast,
        storageOk,
        presenting,
        presentationRevision,
        beginPresentation,
        endPresentation,
      }}
    >
      {children}
    </DemoContext.Provider>
  );
}
export function useDemo() {
  const c = useContext(DemoContext);
  if (!c) throw new Error('DemoProvider missing');
  return c;
}
