import { useEffect, useRef, useState } from 'react';
import {
  Brain,
  Calculator,
  Compass,
  Database,
  FileText,
  Gauge,
  Github,
  Linkedin,
  Mail,
  Menu,
  MessageSquare,
  Route,
  TrendingUp,
  X,
} from 'lucide-react';
import { getApiBaseUrl } from './lib/api';
import ThemeToggle from './components/ThemeToggle';
import ServerWakeupDialog from './components/ServerWakeupDialog';
import OverviewPage from './pages/OverviewPage';
import SalaryPage from './pages/SalaryPage';
import CareerPage from './pages/CareerPage';
import SkillGapPage from './pages/SkillGapPage';
import RoadmapPage from './pages/RoadmapPage';
import ResumePage from './pages/ResumePage';
import InterviewPage from './pages/InterviewPage';
import LinkedinPage from './pages/LinkedinPage';
import GithubPage from './pages/GithubPage';
import OutreachPage from './pages/OutreachPage';

const NAV_GROUPS = [
  {
    title: 'Workspace',
    items: [{ id: 'overview', label: 'Dashboard Overview', icon: Gauge }],
  },
  {
    title: 'Career & Compensation',
    items: [
      { id: 'salary', label: 'AI Salary Predictor', icon: Calculator },
      { id: 'career', label: 'Career Finder ML', icon: Compass },
      { id: 'skillgap', label: 'Skill Gap Analyzer', icon: TrendingUp },
      { id: 'roadmap', label: 'Roadmap Generator', icon: Route },
    ],
  },
  {
    title: 'Audits & Prep',
    items: [
      { id: 'resume', label: 'Resume ATS & Upload', icon: FileText },
      { id: 'interview', label: 'AI Interview Simulator', icon: MessageSquare },
      { id: 'linkedin', label: 'LinkedIn Audit', icon: Linkedin },
      { id: 'github', label: 'Live GitHub Review', icon: Github },
      { id: 'outreach', label: 'Cover Letter & Outreach', icon: Mail },
    ],
  },
];

const ALL_NAV_ITEMS = NAV_GROUPS.flatMap((g) => g.items);

function getTabFromPath() {
  const slug = window.location.pathname.replace(/^\/+|\/+$/g, '').toLowerCase();
  if (!slug) return 'overview';
  return ALL_NAV_ITEMS.some((item) => item.id === slug) ? slug : 'overview';
}

export default function App() {
  const [activeTab, setActiveTab] = useState(getTabFromPath);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [options, setOptions] = useState({});
  const [serverStatus, setServerStatus] = useState('checking');
  const [attempts, setAttempts] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);
  const timerRef = useRef(null);
  const scrollTimersRef = useRef(new WeakMap());

  const handleAutoScroll = (e) => {
    const el = e.currentTarget;
    el.classList.add('is-scrolling');
    const prev = scrollTimersRef.current.get(el);
    if (prev) clearTimeout(prev);
    const next = setTimeout(() => {
      el.classList.remove('is-scrolling');
    }, 900);
    scrollTimersRef.current.set(el, next);
  };

  useEffect(() => {
    let cancelled = false;
    let attemptCount = 0;

    const popupTimer = setTimeout(() => {
      if (!cancelled) setModalOpen(true);
    }, 1200);

    const pingServer = async () => {
      attemptCount += 1;
      if (!cancelled) setAttempts(attemptCount);

      const controller = new AbortController();
      const abortId = setTimeout(() => controller.abort(), 7500);

      try {
        const base = getApiBaseUrl();
        const res = await fetch(`${base}/api/options`, { signal: controller.signal });
        clearTimeout(abortId);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        if (cancelled) return;

        clearTimeout(popupTimer);
        setOptions(data);
        setServerStatus('online');
        if (sessionStorage.getItem('server_modal_closed') !== 'true') {
          setModalOpen(true);
        }
      } catch {
        clearTimeout(abortId);
        if (cancelled) return;
        setModalOpen(true);
        timerRef.current = setTimeout(pingServer, 3500);
      }
    };

    pingServer();

    return () => {
      cancelled = true;
      clearTimeout(popupTimer);
      clearTimeout(timerRef.current);
    };
  }, []);

  const closeModal = () => {
    setModalOpen(false);
    sessionStorage.setItem('server_modal_closed', 'true');
  };

  const activeItem = ALL_NAV_ITEMS.find((n) => n.id === activeTab) || ALL_NAV_ITEMS[0];

  useEffect(() => {
    const onPopState = () => setActiveTab(getTabFromPath());
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const handleSelectTab = (id) => {
    setActiveTab(id);
    setMobileMenuOpen(false);
    const nextPath = id === 'overview' ? '/' : `/${id}`;
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath);
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900 lg:h-screen lg:overflow-hidden dark:bg-slate-950 dark:text-slate-100">
      {/* Mobile Drawer Backdrop */}
      {mobileMenuOpen && (
        <div
          aria-hidden="true"
          onClick={() => setMobileMenuOpen(false)}
          className="fixed inset-0 z-30 bg-slate-950/50 backdrop-blur-xs lg:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-[min(85vw,18rem)] shrink-0 flex-col border-r border-slate-200/90 bg-white px-4 py-5 transition-transform duration-200 sm:px-5 sm:py-6 lg:static lg:w-72 lg:translate-x-0 dark:border-slate-800/90 dark:bg-slate-900/95 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="mb-6 flex items-center justify-between gap-2 px-1">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm shadow-indigo-600/30">
              <Brain className="h-5 w-5" />
            </div>
            <div>
              <div className="font-display text-sm font-bold tracking-tight text-slate-900 dark:text-white">
                CareerPulse AI
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">Career Intelligence</div>
            </div>
          </div>
          <button
            type="button"
            aria-label="Close navigation menu"
            onClick={() => setMobileMenuOpen(false)}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 lg:hidden dark:hover:bg-slate-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav aria-label="Primary navigation" onScroll={handleAutoScroll} className="auto-scrollbar flex-1 space-y-5 overflow-y-auto">
          {NAV_GROUPS.map((group) => (
            <div key={group.title}>
              <div className="mb-2 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                {group.title}
              </div>
              <ul className="space-y-1.5">
                {group.items.map(({ id, label, icon: Icon }) => {
                  const active = activeTab === id;
                  return (
                    <li key={id}>
                      <button
                        type="button"
                        onClick={() => handleSelectTab(id)}
                        className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm font-medium transition ${
                          active
                            ? 'bg-indigo-600 text-white shadow-xs shadow-indigo-600/20'
                            : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/80 dark:hover:text-slate-100'
                        }`}
                      >
                        <Icon className={`h-[18px] w-[18px] shrink-0 ${active ? 'text-white' : 'text-slate-400 dark:text-slate-500'}`} />
                        <span className="truncate">{label}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        <div className="mt-4 rounded-xl border border-slate-200/80 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950/60">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-800 dark:text-slate-200">
            <Database className="h-3.5 w-3.5 text-indigo-500" />
            <span>Career Intelligence Hub</span>
          </div>
          <p className="mt-1 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
            Personalized roadmaps, resume audits &amp; interview prep.
          </p>
        </div>
      </aside>

      {/* Main Content */}
      <div onScroll={handleAutoScroll} className="auto-scrollbar flex min-w-0 flex-1 flex-col lg:h-screen lg:overflow-y-auto">
        <header className="sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-slate-200/90 bg-slate-50/85 px-4 py-3 backdrop-blur-md sm:px-6 sm:py-3.5 dark:border-slate-800/90 dark:bg-slate-950/85">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              aria-label="Open navigation menu"
              onClick={() => setMobileMenuOpen(true)}
              className="shrink-0 rounded-xl border border-slate-200 bg-white p-2 text-slate-700 lg:hidden dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="min-w-0">
              <h1 className="font-display truncate text-base font-bold tracking-tight text-slate-900 sm:text-lg dark:text-white">
                {activeItem.label}
              </h1>
              <p className="hidden truncate text-xs text-slate-500 sm:block dark:text-slate-400">
                Hybrid Machine Learning &amp; AI Career Intelligence
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2.5">
            <ThemeToggle />
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 p-4 sm:p-6">
          {activeTab === 'overview' && <OverviewPage onNavigate={handleSelectTab} />}
          {activeTab === 'salary' && <SalaryPage options={options} />}
          {activeTab === 'career' && <CareerPage options={options} />}
          {activeTab === 'skillgap' && <SkillGapPage options={options} />}
          {activeTab === 'roadmap' && <RoadmapPage options={options} />}
          {activeTab === 'resume' && <ResumePage />}
          {activeTab === 'interview' && <InterviewPage options={options} />}
          {activeTab === 'linkedin' && <LinkedinPage />}
          {activeTab === 'github' && <GithubPage />}
          {activeTab === 'outreach' && <OutreachPage />}
        </main>
      </div>

      <ServerWakeupDialog
        open={modalOpen}
        status={serverStatus}
        attempts={attempts}
        onClose={closeModal}
      />
    </div>
  );
}
