import { useEffect, useState } from 'react';
import { GitBranch, ListChecks, Search } from 'lucide-react';
import { apiPost } from '../lib/api';
import {
  Card,
  CardTitle,
  ErrorBanner,
  FormField,
  ResultSpinner,
  SubmitButton,
  inputClass,
} from '../components/UiPrimitives';

export default function SkillGapPage({ options }) {
  const [currentRole, setCurrentRole] = useState('Junior Developer');
  const [targetRole, setTargetRole] = useState('');
  const [skills, setSkills] = useState('Python, Git, Basic SQL');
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
      const data = await apiPost('/api/skill-gap', {
        current_role: currentRole,
        target_role: targetRole,
        current_skills: skills,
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
        <CardTitle icon={GitBranch}>Role Transition Setup</CardTitle>
        <form onSubmit={handleSubmit}>
          <FormField label="Current Role">
            <input
              type="text"
              className={inputClass}
              value={currentRole}
              onChange={(e) => setCurrentRole(e.target.value)}
            />
          </FormField>

          <FormField label="Target Goal Role">
            <select className={inputClass} value={targetRole} onChange={(e) => setTargetRole(e.target.value)}>
              {(options.target_roles || []).map((role) => (
                <option key={role} value={role}>
                  {role}
                </option>
              ))}
            </select>
          </FormField>

          <FormField label="Your Existing Skills">
            <input type="text" className={inputClass} value={skills} onChange={(e) => setSkills(e.target.value)} />
          </FormField>

          <SubmitButton loading={loading} icon={Search}>
            Analyze Skill Gaps
          </SubmitButton>
        </form>
      </Card>

      <Card>
        <CardTitle icon={ListChecks} iconColor="text-emerald-500">
          Gap Diagnosis &amp; Action Plan
        </CardTitle>
        <ErrorBanner error={error} />
        {loading && <ResultSpinner message="Analyzing Skill Gap & Readiness..." />}
        {!loading && result && (
          <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/50">
            <div className="flex flex-wrap items-center gap-6">
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">Readiness Score</div>
                <div className="text-3xl font-extrabold text-indigo-600 dark:text-indigo-400">
                  {result.readiness_percentage}%
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">Est. Months to Bridge</div>
                <div className="text-2xl font-bold text-cyan-600 dark:text-cyan-400">
                  {result.estimated_months_to_close_gap} Months
                </div>
              </div>
            </div>

            <div>
              <div className="mb-2 text-xs font-semibold text-slate-600 dark:text-slate-400">
                Missing Critical Skills:
              </div>
              <div className="flex flex-wrap gap-2">
                {(result.missing_skills || []).map((skill) => (
                  <span
                    key={skill}
                    className="rounded-full border border-rose-500/30 bg-rose-500/10 px-2.5 py-1 text-xs font-medium text-rose-600 dark:text-rose-400"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-3.5 text-xs leading-relaxed text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
              <strong className="block mb-1 text-slate-900 dark:text-slate-100">Recommended Learning Strategy:</strong>
              {result.recommended_resources}
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
