import { Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import {
  ArrowUpRight,
  Check,
  FileText,
  Flame,
  Github,
  Layers,
  MessageSquare,
  PieChart,
  Route,
  TrendingUp,
} from 'lucide-react';
import { Badge, Card, CardTitle } from '../components/UiPrimitives';

ChartJS.register(ArcElement, Tooltip, Legend);

const TOP_ROLES = [
  { role: 'AI / ML Architect', sub: 'Deep Learning & GenAI', inr: '₹34.5 – ₹58.0 L', usd: '$42k – $70k/yr' },
  { role: 'MLOps Engineer', sub: 'Docker, Kubernetes, CI/CD', inr: '₹24.0 – ₹42.0 L', usd: '$29k – $51k/yr' },
  { role: 'Full Stack Engineer', sub: 'FastAPI, React, Cloud APIs', inr: '₹20.0 – ₹36.0 L', usd: '$24k – $44k/yr' },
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
    desc: 'Parse PDF/DOCX resumes and get instant ATS scoring.',
    icon: FileText,
    iconBg: 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400',
  },
  {
    tab: 'interview',
    title: 'AI Mock Interview',
    desc: 'Practice DSA, system design & get graded out of 10.',
    icon: MessageSquare,
    iconBg: 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400',
  },
  {
    tab: 'github',
    title: 'Live GitHub Audit',
    desc: 'Analyze public repos, code quality grade & tech stack.',
    icon: Github,
    iconBg: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
  },
  {
    tab: 'roadmap',
    title: 'Career Roadmap',
    desc: 'Generate phased learning plans, courses & projects.',
    icon: Route,
    iconBg: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
  },
];

const HIGHLIGHTS = [
  'PDF / DOCX Resume Upload',
  'Live GitHub API Fetch',
  'AI Interview Answer Scoring',
  'INR Lakhs Salary Predictor',
  '1.6M ML Dataset Engine',
  'AI-Powered Career Insights',
];

export default function OverviewPage({ onNavigate }) {
  const chartData = {
    labels: ['Data Science', 'IT & Dev', 'Engineering', 'Sales & Marketing', 'Management'],
    datasets: [
      {
        data: [30, 25, 20, 15, 10],
        backgroundColor: ['#4f46e5', '#0891b2', '#059669', '#d97706', '#db2777'],
        borderWidth: 0,
      },
    ],
  };

  return (
    <div className="space-y-6">
      {/* Quick Launchpad Strip */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {LAUNCHPAD.map(({ tab, title, desc, icon: Icon, iconBg }) => (
          <button
            key={tab}
            type="button"
            onClick={() => onNavigate(tab)}
            className="group flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 text-left shadow-xs transition hover:-translate-y-0.5 hover:border-indigo-500/40 hover:shadow-md dark:border-slate-800/90 dark:bg-slate-900/80"
          >
            <div className="flex items-start justify-between">
              <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${iconBg}`}>
                <Icon className="h-5 w-5" />
              </div>
              <ArrowUpRight className="h-4 w-4 text-slate-400 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-indigo-500" />
            </div>
            <div className="mt-4">
              <div className="font-display text-sm font-bold text-slate-900 dark:text-white">{title}</div>
              <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">{desc}</p>
            </div>
          </button>
        ))}
      </div>

      {/* Bento Row 1 */}
      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <CardTitle
            icon={Flame}
            iconBg="bg-amber-500/10 text-amber-600 dark:text-amber-400"
            subtitle="Benchmark packages across top engineering tracks"
          >
            Top High-Paying Roles (INR &amp; USD)
          </CardTitle>
          <div className="space-y-2.5">
            {TOP_ROLES.map((item) => (
              <div
                key={item.role}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-slate-50/70 px-3.5 py-3 sm:px-4 dark:border-slate-800 dark:bg-slate-950/50"
              >
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">{item.role}</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">{item.sub}</div>
                </div>
                <div className="text-left sm:text-right">
                  <div className="font-mono-num text-sm font-bold text-emerald-600 dark:text-emerald-400">
                    {item.inr}
                  </div>
                  <div className="font-mono-num text-xs text-cyan-600 dark:text-cyan-400">{item.usd}</div>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <CardTitle
            icon={TrendingUp}
            iconBg="bg-cyan-500/10 text-cyan-600 dark:text-cyan-400"
            subtitle="Fastest growing technical skills across job postings"
          >
            Trending Tech Skills (2026 Demand)
          </CardTitle>
          <div className="flex flex-wrap gap-2">
            {TRENDING_SKILLS.map((skill) => (
              <Badge key={skill} tone="primary" icon={TrendingUp} className="px-3 py-1.5">
                {skill}
              </Badge>
            ))}
          </div>
        </Card>
      </div>

      {/* Bento Row 2 */}
      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <CardTitle
            icon={Layers}
            subtitle="1.6M+ career data points & intelligent insights"
          >
            Dataset &amp; AI Knowledge Hub
          </CardTitle>
          <p className="mb-4 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
            Combines 8 Machine Learning Datasets (1.6M Rows) with Advanced AI Models in a Hybrid System to analyze
            Resumes, PDF uploads, GitHub profiles, and practice live AI Mock Interviews.
          </p>
          <div className="flex flex-wrap gap-2">
            {HIGHLIGHTS.map((item) => (
              <Badge key={item} tone="neutral" icon={Check}>
                {item}
              </Badge>
            ))}
          </div>
        </Card>

        <Card>
          <CardTitle
            icon={PieChart}
            iconBg="bg-purple-500/10 text-purple-600 dark:text-purple-400"
            subtitle="Distribution of benchmarked roles by domain"
          >
            Industry Salary Benchmarks
          </CardTitle>
          <div className="mx-auto h-56 w-full max-w-sm">
            <Doughnut
              data={chartData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { position: 'bottom', labels: { boxWidth: 12, padding: 12 } } },
              }}
            />
          </div>
        </Card>
      </div>
    </div>
  );
}
