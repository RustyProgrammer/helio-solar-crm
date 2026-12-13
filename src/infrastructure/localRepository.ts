import type { DemoRepository, DemoState } from '../shared/model';
const KEY = 'helio-demo-v1';
export class LocalDemoRepository implements DemoRepository {
  load(): DemoState | null {
    try {
      const v = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (
        v?.version !== 1 ||
        !Array.isArray(v.leads) ||
        !Array.isArray(v.tasks) ||
        !Array.isArray(v.jobs) ||
        !Array.isArray(v.offers) ||
        typeof v.content?.headline !== 'string' ||
        !Array.isArray(v.content?.projects) ||
        !v.draft
      )
        return null;
      return v;
    } catch {
      return null;
    }
  }
  save(state: DemoState) {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
      return true;
    } catch {
      return false;
    }
  }
  clear() {
    try {
      localStorage.removeItem(KEY);
    } catch {
      /* storage is optional */
    }
  }
}
