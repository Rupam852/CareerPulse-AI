import { useState } from 'react';
import { Award, BookOpen, CheckSquare, Clock, Flag, Laptop, Map, Route, Signal, Square } from 'lucide-react';
import { apiPost, getApiKey } from '../lib/api';
import { clearHistory, getHistory, saveHistory } from '../lib/history';
import {
  Badge,
  Card,
  CardTitle,
  CopyButton,
  EmptyState,
  ErrorBanner,
  ExportPdfButton,
  FormActions,
  FormField,
  HistoryPanel,
  ResultSpinner,
  ScoreProgress,
  SelectBox,
  inputClass,
} from '../components/UiPrimitives';

function getCompletedStorageKey(currentRole, targetRole) {
  return `careerpulse_roadmap_done_${(currentRole || 'start').toLowerCase()}_${(targetRole || 'goal').toLowerCase()}`;
}

export default function RoadmapPage({ options }) {
  const [currentRole, setCurrentRole] = useState('');
  const [targetRole, setTargetRole] = useState('');
  const [weeklyHours, setWeeklyHours] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);
  const [completedPhases, setCompletedPhases] = useState({});
  const [history, setHistory] = useState(() => getHistory('roadmap'));

  const loadCompleted = (storageKey) => {
    try {
      const raw = localStorage.getItem(storageKey);
      setCompletedPhases(raw ? JSON.parse(raw) : {});
    } catch {
      setCompletedPhases({});
    }
  };

  const togglePhase = (idx) => {
    const key = result?._storageKey || getCompletedStorageKey(currentRole, targetRole);
    const next = { ...completedPhases, [idx]: !completedPhases[idx] };
    setCompletedPhases(next);
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {}
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const data = await apiPost('/api/roadmap', {
        current_role: currentRole,
        target_role: targetRole,
        weekly_hours: parseInt(weeklyHours, 10) || 10,
        api_key: getApiKey(),
      });
      const storageKey = getCompletedStorageKey(currentRole, targetRole);
      const payload = { ...data, _storageKey: storageKey };
      setResult(payload);
      loadCompleted(storageKey);
      const dedupeKey = `${currentRole}:${targetRole}:${weeklyHours || 10}`;
      setHistory(saveHistory('roadmap', `${currentRole} → ${targetRole}`, payload, dedupeKey));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const totalPhases = result?.phases?.length || 0;
  const doneCount = result?.phases?.filter((_, idx) => completedPhases[idx]).length || 0;

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <Card className="no-print">
        <CardTitle icon={Route} subtitle="AI-tailored multi-phase learning timeline">
          Target Role Selection
        </CardTitle>
        <form onSubmit={handleSubmit}>
          <FormField label="Current Role">
            <input
              type="text"
              className={inputClass}
              value={currentRole}
              placeholder="Data Analyst"
              onChange={(e) => setCurrentRole(e.target.value)}
            />
          </FormField>

          <FormField label="Target Role">
            <SelectBox value={targetRole} onChange={(e) => setTargetRole(e.target.value)} placeholder="Choose target role...">
              {(options.target_roles || []).map((role) => (
                <option key={role} value={role}>
                  {role}
                </option>
              ))}
            </SelectBox>
          </FormField>

          <FormField label="Weekly Commitment" hint="Hours per week">
            <input
              type="number"
              className={inputClass}
              value={weeklyHours}
              min="2"
              max="40"
              placeholder="12"
              onChange={(e) => setWeeklyHours(e.target.value)}
            />
          </FormField>

          <FormActions
            loading={loading}
            icon={Map}
            submitLabel="Generate Personal Roadmap"
            onReset={() => {
              setCurrentRole('');
              setTargetRole('');
              setWeeklyHours('');
              setResult(null);
              setError('');
            }}
            onSample={() => {
              setCurrentRole('Data Analyst');
              if (options.target_roles?.length) setTargetRole(options.target_roles[0]);
              setWeeklyHours('12');
            }}
          />
        </form>

        <HistoryPanel
          items={history}
          onSelect={(saved) => {
            setResult(saved);
            if (saved?._storageKey) {
              loadCompleted(saved._storageKey);
            } else {
              setCompletedPhases({});
            }
          }}
          onClear={() => setHistory(clearHistory('roadmap'))}
        />
      </Card>

      <Card className="print-area">
        <CardTitle
          icon={Route}
          iconBg="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
          subtitle="Phases, resources & portfolio projects"
        >
          Step-by-Step Learning Timeline
        </CardTitle>
        <ErrorBanner error={error} />
        {loading && <ResultSpinner message="Building Custom AI Career Roadmap..." />}
        {!loading && !result && (
          <EmptyState
            icon={Map}
            title="No roadmap generated yet"
            description="Choose your target role and weekly study hours to generate a structured learning plan."
          />
        )}
        {!loading && result && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-2">
                <Badge tone="primary" icon={Clock}>
                  {result.total_duration_months} Months
                </Badge>
                <Badge tone="cyan" icon={Award}>
                  {result.target_certification}
                </Badge>
                <Badge tone="success" icon={Signal}>
                  {result.difficulty_level}
                </Badge>
              </div>
              <div className="flex items-center gap-2">
                <CopyButton
                  label="Copy"
                  text={(result.phases || [])
                    .map((p, i) => `${p.phase_name || `Phase ${i + 1}`}: ${p.description || ''}\nSkills: ${(p.key_skills || []).join(', ')}`)
                    .join('\n\n')}
                />
                <ExportPdfButton />
              </div>
            </div>

            {totalPhases > 0 && (
              <ScoreProgress label="Roadmap Progress" value={doneCount} max={totalPhases} tone="success" />
            )}

            <div className="relative space-y-4 pl-6 before:absolute before:bottom-3 before:left-[11px] before:top-3 before:w-px before:bg-slate-200 dark:before:bg-slate-800">
              {(result.phases || []).map((p, idx) => {
                const isDone = Boolean(completedPhases[idx]);
                return (
                  <div
                    key={`${p.phase_name}-${idx}`}
                    className={`relative rounded-xl border p-4 transition ${
                      isDone
                        ? 'border-emerald-500/30 bg-emerald-500/5'
                        : 'border-slate-200/80 bg-slate-50/70 dark:border-slate-800 dark:bg-slate-950/50'
                    }`}
                  >
                    <span
                      className={`font-mono-num absolute -left-6 top-4 flex h-6 w-6 items-center justify-center rounded-full border text-[11px] font-bold text-white shadow-xs ${
                        isDone ? 'border-emerald-500/30 bg-emerald-600' : 'border-indigo-500/30 bg-indigo-600'
                      }`}
                    >
                      {idx + 1}
                    </span>
                    <div className="flex items-start justify-between gap-2">
                      <div className={`font-display text-sm font-bold ${isDone ? 'text-emerald-600 line-through dark:text-emerald-400' : 'text-indigo-600 dark:text-indigo-400'}`}>
                        {p.phase_name || `Phase ${idx + 1}`}
                      </div>
                      <button
                        type="button"
                        role="checkbox"
                        aria-checked={isDone}
                        onClick={() => togglePhase(idx)}
                        aria-label={isDone ? `Mark phase ${idx + 1} incomplete` : `Mark phase ${idx + 1} complete`}
                        className="no-print shrink-0 text-slate-400 transition hover:text-emerald-600"
                      >
                        {isDone ? <CheckSquare className="h-4 w-4 text-emerald-500" /> : <Square className="h-4 w-4" />}
                      </button>
                    </div>
                    {p.description && <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">{p.description}</p>}
                    {p.key_skills?.length > 0 && (
                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {p.key_skills.map((sk) => (
                          <Badge key={sk} tone="neutral">
                            {sk}
                          </Badge>
                        ))}
                      </div>
                    )}
                    {p.recommended_resources && (
                      <div className="mt-2.5 flex items-start gap-1.5 text-xs text-emerald-700 dark:text-emerald-400">
                        <BookOpen className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                        <span>
                          <strong>Resources:</strong> {p.recommended_resources}
                        </span>
                      </div>
                    )}
                    {p.project_idea && (
                      <div className="mt-2 flex items-start gap-1.5 rounded-lg border border-indigo-500/20 bg-indigo-500/10 p-2.5 text-xs text-indigo-700 dark:text-indigo-300">
                        <Laptop className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                        <span>
                          <strong>Portfolio Project:</strong> {p.project_idea}
                        </span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {result.milestones?.length > 0 && (
              <div className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-950/50">
                <div className="mb-2 text-xs font-bold text-amber-600 dark:text-amber-400">Key Target Milestones</div>
                <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
                  {result.milestones.map((m) => (
                    <li key={m} className="flex items-start gap-2">
                      <Flag className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-500" />
                      <span>{m}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {result.career_tips && (
              <div className="border-l-4 border-cyan-500 pl-3 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                <strong className="text-slate-800 dark:text-slate-200">Mentor Career Advice:</strong>{' '}
                {result.career_tips}
              </div>
            )}
          </div>
        )}
      </Card>
    </div>
  );
}
