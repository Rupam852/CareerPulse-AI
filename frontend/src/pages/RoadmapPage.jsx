import { useEffect, useState } from 'react';
import { Award, BookOpen, Clock, Flag, Laptop, Map, Route, Signal } from 'lucide-react';
import { apiPost, getApiKey } from '../lib/api';
import {
  Badge,
  Card,
  CardTitle,
  EmptyState,
  ErrorBanner,
  FormField,
  ResultSpinner,
  SubmitButton,
  inputClass,
} from '../components/UiPrimitives';

export default function RoadmapPage({ options }) {
  const [currentRole, setCurrentRole] = useState('');
  const [targetRole, setTargetRole] = useState('');
  const [weeklyHours, setWeeklyHours] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  useEffect(() => {
    if (options.target_roles?.length && !targetRole) setTargetRole(options.target_roles[0]);
  }, [options, targetRole]);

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
      setResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <Card>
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
            <select className={inputClass} value={targetRole} onChange={(e) => setTargetRole(e.target.value)}>
              {(options.target_roles || []).map((role) => (
                <option key={role} value={role}>
                  {role}
                </option>
              ))}
            </select>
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

          <SubmitButton loading={loading} icon={Map}>
            Generate Personal Roadmap
          </SubmitButton>
        </form>
      </Card>

      <Card>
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
            <div className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
              Generated via: {result.source || 'AI Mentor'}
            </div>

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

            <div className="space-y-3">
              {(result.phases || []).map((p, idx) => (
                <div
                  key={`${p.phase_name}-${idx}`}
                  className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/50"
                >
                  <div className="font-display text-sm font-bold text-indigo-600 dark:text-indigo-400">
                    {p.phase_name || `Phase ${idx + 1}`}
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
              ))}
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
