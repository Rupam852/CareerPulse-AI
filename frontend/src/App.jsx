import { useEffect, useRef, useState } from 'react';
import {
  Brain,
  Calculator,
  CheckCircle2,
  Compass,
  Database,
  FileText,
  Gauge,
  Github,
  Linkedin,
  Loader2,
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

const NAV_ITEMS = [
  { id: 'overview', label: 'Dashboard Overview', icon: Gauge },
  { id: 'salary', label: 'AI Salary Predictor', icon: Calculator },
  { id: 'career', label: 'Career Finder ML', icon: Compass },
  { id: 'skillgap', label: 'Skill Gap Analyzer', icon: TrendingUp },
  { id: 'roadmap', label: 'Roadmap Generator', icon: Route },
  { id: 'resume', label: 'Resume ATS & File Upload', icon: FileText },
  { id: 'interview', label: 'AI Interview Simulator', icon: MessageSquare },
  { id: 'linkedin', label: 'LinkedIn Audit', icon: Linkedin },
  { id: 'github', label: 'Live GitHub Review', icon: Github },
];

export default function App() {
  const [activeTab, setActiveTab] = useState('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [options, setOptions] = useState({});
  const [serverStatus, setServerStatus] = useState('checking');
  const [attempts, setAttempts] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);
  const timerRef = useRef(null);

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

  const activeItem = NAV_ITEMS.find((n) => n.id === activeTab) || NAV_ITEMS[0];

  const handleSelectTab = (id) => {
    setActiveTab(id);
    setMobileMenuOpen(false);
  };

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 shrink-0 border-r border-slate-200 bg-white/95 p-4 backdrop-blur-md transition-transform lg:static lg:translate-x-0 dark:border-slate-800 dark:bg-slate-900/90 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="mb-6 flex items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-cyan-500 text-white shadow-md">
              <Brain className="h-5 w-5" />
            </div>
            <div>
              <div className="text-sm font-extrabold tracking-tight">AI Career Mentor</div>
              <div className="text-[10px] text-slate-500 dark:text-slate-400">Hybrid ML &amp; AI Intelligence</div>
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

        <nav aria-label="Primary navigation">
          <ul className="space-y-1">
            {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
              const active = activeTab === id;
              return (
                <li key={id}>
                  <button
                    type="button"
                    onClick={() => handleSelectTab(id)}
                    className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-xs font-semibold transition ${
                      active
                        ? 'bg-gradient-to-r from-indigo-600 to-cyan-600 text-white shadow-sm'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{label}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white/85 px-5 py-3.5 backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/85">
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Open navigation menu"
              onClick={() => setMobileMenuOpen(true)}
              className="rounded-lg border border-slate-200 p-2 text-slate-700 lg:hidden dark:border-slate-700 dark:text-slate-200"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div>
              <h2 className="text-lg font-extrabold tracking-tight">{activeItem.label}</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Powered by 1.6M ML Datasets &amp; Hybrid AI Models
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <ThemeToggle />
            <span className="hidden items-center gap-1.5 rounded-full border border-slate-200 bg-slate-100 px-3 py-1 text-xs font-medium sm:inline-flex dark:border-slate-700 dark:bg-slate-800">
              <Database className="h-3.5 w-3.5 text-indigo-500" /> 8 Modules
            </span>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${
                serverStatus === 'online'
                  ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                  : 'border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400'
              }`}
            >
              {serverStatus === 'online' ? (
                <>
                  <CheckCircle2 className="h-3.5 w-3.5" /> Server: Online
                </>
              ) : (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" /> Waking Up...
                </>
              )}
            </span>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 p-5">
          {activeTab === 'overview' && <OverviewPage onNavigate={handleSelectTab} />}
          {activeTab === 'salary' && <SalaryPage options={options} />}
          {activeTab === 'career' && <CareerPage options={options} />}
          {activeTab === 'skillgap' && <SkillGapPage options={options} />}
          {activeTab === 'roadmap' && <RoadmapPage options={options} />}
          {activeTab === 'resume' && <ResumePage />}
          {activeTab === 'interview' && <InterviewPage options={options} />}
          {activeTab === 'linkedin' && <LinkedinPage />}
          {activeTab === 'github' && <GithubPage />}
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
