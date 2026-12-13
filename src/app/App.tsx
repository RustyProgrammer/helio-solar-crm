import { useEffect, useState } from 'react';
import { Routes, Route, NavLink, Link, Outlet, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  FileText,
  CalendarDays,
  HardHat,
  PanelsTopLeft,
  ArrowUpRight,
  RotateCcw,
  Menu,
  X,
  Leaf,
  Check,
  Sparkles,
} from 'lucide-react';
import { useDemo } from './DemoProvider';
import { Logo, Modal } from '../shared/ui';
import { WebsitePage } from '../features/website/WebsitePage';
import { DashboardPage } from '../features/dashboard/DashboardPage';
import { LeadsPage } from '../features/leads/LeadsPage';
import { OffersPage } from '../features/offers/OffersPage';
import { OperationsPage, CalendarPage } from '../features/operations/OperationsPage';
import { ContentPage } from '../features/content/ContentPage';
import { AssistantPage } from '../features/assistant/AssistantPage';
import { PresentationPage } from '../features/presentation/PresentationPage';
import { WalkthroughProvider, DemoLauncher } from '../features/walkthrough/WalkthroughProvider';
const links = [
  ['/admin', 'Privire de ansamblu', LayoutDashboard],
  ['/admin/leads', 'Cereri & clienți', Users],
  ['/admin/offers', 'Oferte', FileText],
  ['/admin/jobs', 'Instalări', HardHat],
  ['/admin/calendar', 'Calendar & sarcini', CalendarDays],
  ['/admin/cms', 'Conținut website', PanelsTopLeft],
  ['/admin/assistant', 'Asistent AI · demo', Sparkles],
] as const;
function AdminLayout() {
  const { state, reset, notice, toast, storageOk } = useDemo();
  const [menu, setMenu] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const location = useLocation();
  useEffect(() => {
    setMenu(false);
    window.scrollTo(0, 0);
  }, [location.pathname]);
  useEffect(() => {
    if (notice) {
      const timer = setTimeout(() => toast(''), 6500);
      return () => clearTimeout(timer);
    }
  }, [notice, toast]);
  return (
    <div className="admin-shell">
      <aside className={`sidebar ${menu ? 'expanded' : ''}`}>
        <Logo />
        <div className="workspace-label">
          <span className="workspace-icon">
            <Leaf size={19} />
          </span>
          <div>
            <strong>Helio Workspace</strong>
            <small>Echipa ta. În același loc.</small>
          </div>
        </div>
        <p className="nav-label">SPAȚIU DE LUCRU</p>
        <nav aria-label="Administrare">
          {links.map(([to, label, Icon]) => (
            <NavLink end={to === '/admin'} key={to} to={to}>
              <Icon size={19} />
              <span>{label}</span>
              {to === '/admin/leads' && (
                <span className="nav-count">
                  {state.leads.filter((l) => l.stage === 'Nou').length}
                </span>
              )}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="demo-card">
            <span className="live-dot" />
            <strong>Un demo. Toate posibilitățile.</strong>
            <p>Explorează liber. Modificările rămân în browserul tău.</p>
            <button onClick={() => setConfirm(true)}>
              <RotateCcw size={14} /> Resetează demo-ul
            </button>
          </div>
          <Link className="back-site" to="/demo">
            Vezi website-ul <ArrowUpRight size={17} />
          </Link>
          <div className="user-profile">
            <span className="avatar">AM</span>
            <div>
              <strong>Alex Marin</strong>
              <small>Administrator · cont demo</small>
            </div>
          </div>
        </div>
      </aside>
      <div className="admin-main">
        <header className="admin-topbar">
          <button
            className="icon-button mobile-menu"
            onClick={() => setMenu(!menu)}
            aria-label="Meniu administrare"
          >
            {menu ? <X /> : <Menu />}
          </button>
          <span className="breadcrumb">
            Workspace <span>/</span> {links.find(([to]) => to === location.pathname)?.[1] || 'Demo'}
          </span>
          <div>
            <Link
              to="/admin/assistant"
              state={{ from: location.pathname }}
              className="assistant-toolbar-link"
              aria-label="Deschide asistentul AI demo"
            >
              <Sparkles size={16} />
              <span>Asistent</span>
            </Link>
            <DemoLauncher />
            <Link to="/demo" className="preview-link">
              Website <ArrowUpRight size={16} />
            </Link>
          </div>
        </header>
        <div className="admin-content">
          {!storageOk && (
            <p className="storage-warning" role="alert">
              Stocarea browserului nu este disponibilă. Modificările se păstrează doar până la
              reîncărcare.
            </p>
          )}
          <Outlet />
        </div>
        <footer className="admin-footer">
          <Link to="/">Helio Workspace · Prezentarea platformei</Link>{' '}
          <span>Demo cu date fictive · Fără servicii externe conectate</span>
        </footer>
      </div>
      {notice && (
        <div role="status" className="toast">
          <Check size={20} />
          <span>{notice}</span>
          <button
            aria-label="Închide notificarea"
            className="icon-button"
            onClick={() => toast('')}
          >
            <X size={15} />
          </button>
        </div>
      )}
      {confirm && (
        <Modal title="Resetezi demo-ul?" onClose={() => setConfirm(false)}>
          <p>
            Modificările locale ale cererilor, ofertelor, lucrărilor și conținutului vor fi
            înlocuite cu exemplele inițiale.
          </p>
          <div className="modal-actions">
            <button className="button outline" onClick={() => setConfirm(false)}>
              Anulează
            </button>
            <button
              className="button dark"
              onClick={() => {
                reset();
                setConfirm(false);
              }}
            >
              Resetează toate datele
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
function ScrollTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      document.getElementById(hash.slice(1))?.scrollIntoView();
    } else {
      window.scrollTo(0, 0);
    }
  }, [pathname, hash]);
  return null;
}
export function App() {
  const { presentationRevision } = useDemo();
  return (
    <WalkthroughProvider>
      <ScrollTop />
      <Routes key={presentationRevision}>
        <Route path="/" element={<PresentationPage />} />
        <Route path="/demo" element={<WebsitePage />} />
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<DashboardPage />} />
          <Route path="leads" element={<LeadsPage />} />
          <Route path="offers" element={<OffersPage />} />
          <Route path="jobs" element={<OperationsPage />} />
          <Route path="calendar" element={<CalendarPage />} />
          <Route path="cms" element={<ContentPage />} />
          <Route path="assistant" element={<AssistantPage />} />
        </Route>
        <Route
          path="*"
          element={
            <div className="not-found">
              <Logo />
              <h1>Pagina nu există.</h1>
              <Link className="button dark" to="/">
                Înapoi la site
              </Link>
            </div>
          }
        />
      </Routes>
    </WalkthroughProvider>
  );
}
