import { Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import {
  Check,
  FileText,
  Flame,
  Github,
  Layers,
  MessageSquare,
  PieChart,
  Rocket,
  Route,
  TrendingUp,
} from 'lucide-react';
import { Card, CardTitle } from '../components/UiPrimitives';

ChartJS.register(ArcElement, Tooltip, Legend);

const TOP_ROLES = [
  { role: 'AI / ML Architect', sub: 'Deep Learning & GenAI', inr: '₹34.5 - ₹58.0 L', usd: '$42k - $70k/yr' },
  { role: 'MLOps Engineer', sub: 'Docker, Kubernetes, CI/CD', inr: '₹24.0 - ₹42.0 L', usd: '$29k - $51k/yr' },
  { role: 'Full Stack Engineer', sub: 'FastAPI, React, Cloud APIs', inr: '₹20.0 - ₹36.0 L', usd: '$24k - $44k/yr' },
];

const TRENDING_SKILLS = [
  'Python 3.12 (+48%)',
  'FastAPI & REST (+42%)',
  'PyTorch & LLMs (+55%)',
  'Docker & Cloud (+36%)',
  'React & Next.js (+34%)',
  'SQL & BigQuery (+29%)',
];

const LAUNCHPAD = [
  {
    tab: 'resume',
    title: 'Resume ATS & Upload',
    desc: 'Parse PDF/DOCX resumes and get instant ATS evaluation.',
    icon: FileText,
    color: 'text-indigo-500',
  },
  {
    tab: 'interview',
    title: 'AI Mock Interview',
    desc: 'Practice interview questions and get scored out of 10.',
    icon: MessageSquare,
    color: 'text-cyan-500',
  },
  {
    tab: 'github',
    title: 'Live GitHub Audit',
    desc: 'Audit repositories, code quality grade, and developer tier.',
    icon: Github,
    color: 'text-emerald-500',
  },
  {
    tab: 'roadmap',
    title: 'Career Roadmap',
    desc: 'Get multi-phase learning roadmaps, courses, and project ideas.',
    icon: Route,
    color: 'text-amber-500',
  },
];

const HIGHLIGHTS = [
  'PDF / DOCX Resume Upload',
  'Live GitHub API Fetch',
  'AI Interview Answer Scoring',
  'INR Lakhs Salary Predictor',
  '1.6M ML Dataset Engine',
  'OpenRouter AI Support',
];

export default function OverviewPage({ onNavigate }) {
  const chartData = {
    labels: ['Data Science', 'IT & Dev', 'Engineering', 'Sales & Marketing', 'Management'],
    datasets: [
      {
        data: [30, 25, 20, 15, 10],
        backgroundColor: ['#6366f1', '#06b6d4', '#10b981', '#f59e0b', '#ec4899'],
        borderWidth: 0,
      },
    ],
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <CardTitle icon={Flame} iconColor="text-amber-500">
            Top High-Paying Roles (INR &amp; USD)
          </CardTitle>
          <div className="space-y-2.5">
            {TOP_ROLES.map((item) => (
              <div
                key={item.role}
                className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-950/50"
              >
                <div>
                  <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">{item.role}</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">{item.sub}</div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-bold text-emerald-600 dark:text-emerald-400">{item.inr}</div>
                  <div className="text-xs text-cyan-600 dark:text-cyan-400">{item.usd}</div>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <CardTitle icon={TrendingUp} iconColor="text-cyan-500">
            Trending Tech Skills (2026 Demand)
          </CardTitle>
          <div className="flex flex-wrap gap-2.5">
            {TRENDING_SKILLS.map((skill) => (
              <span
                key={skill}
                className="inline-flex items-center gap-1.5 rounded-full border border-indigo-500/20 bg-indigo-500/10 px-3 py-1.5 text-xs font-medium text-indigo-700 dark:text-indigo-300"
              >
                <TrendingUp className="h-3.5 w-3.5 text-emerald-500" />
                {skill}
              </span>
            ))}
          </div>
        </Card>
      </div>

      <div>
        <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-slate-100">
          <Rocket className="h-4 w-4 text-emerald-500" />
          Quick Launchpad Tools
        </h3>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {LAUNCHPAD.map(({ tab, title, desc, icon: Icon, color }) => (
            <button
              key={tab}
              type="button"
              onClick={() => onNavigate(tab)}
              className="rounded-2xl border border-slate-200/80 bg-white/90 p-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-500/40 hover:shadow-md dark:border-slate-800 dark:bg-slate-900/75"
            >
              <Icon className={`mb-3 h-6 w-6 ${color}`} />
              <div className="text-sm font-bold text-slate-900 dark:text-slate-100">{title}</div>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{desc}</p>
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <CardTitle icon={Layers}>Dataset &amp; AI Knowledge Hub</CardTitle>
          <p className="mb-4 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
            Combines 8 Machine Learning Datasets (1.6M Rows) with Advanced AI Models in a Hybrid System to analyze
            Resumes, PDF uploads, GitHub profiles, and practice live AI Mock Interviews.
          </p>
          <div className="flex flex-wrap gap-2">
            {HIGHLIGHTS.map((item) => (
              <span
                key={item}
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
              >
                <Check className="h-3 w-3 text-emerald-500" />
                {item}
              </span>
            ))}
          </div>
        </Card>

        <Card>
          <CardTitle icon={PieChart} iconColor="text-purple-500">
            Industry Salary Benchmarks
          </CardTitle>
          <div className="mx-auto max-h-56 w-full max-w-sm">
            <Doughnut
              data={chartData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { position: 'right' } },
              }}
            />
          </div>
        </Card>
      </div>
    </div>
  );
}
