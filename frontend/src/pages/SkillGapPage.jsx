import { useState } from 'react';
import { GitBranch, ListChecks, Search } from 'lucide-react';
import { apiPost } from '../lib/api';
import {
  Badge,
  Card,
  CardTitle,
  CopyButton,
  EmptyState,
  ErrorBanner,
  FormActions,
  FormField,
  MetricTile,
  ResultSpinner,
  ScoreProgress,
  SelectBox,
  inputClass,
} from '../components/UiPrimitives';

export default function SkillGapPage({ options }) {
  const [currentRole, setCurrentRole] = useState('');
  const [targetRole, setTargetRole] = useState('');
  const [skills, setSkills] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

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
        <CardTitle icon={GitBranch} subtitle="Compare current skills against target role">
          Role Transition Setup
        </CardTitle>
        <form onSubmit={handleSubmit}>
          <FormField label="Current Role">
            <input
              type="text"
              className={inputClass}
              value={currentRole}
              placeholder="Junior Developer"
              onChange={(e) => setCurrentRole(e.target.value)}
            />
          </FormField>

          <FormField label="Target Goal Role">
            <SelectBox value={targetRole} onChange={(e) => setTargetRole(e.target.value)} placeholder="Choose target role...">
              {(options.target_roles || []).map((role) => (
                <option key={role} value={role}>
                  {role}
                </option>
              ))}
            </SelectBox>
          </FormField>

          <FormField label="Your Existing Skills" hint="Comma separated">
            <input
              type="text"
              className={inputClass}
              value={skills}
              placeholder="Python, Git, Basic SQL"
              onChange={(e) => setSkills(e.target.value)}
            />
          </FormField>

          <FormActions
            loading={loading}
            icon={Search}
            submitLabel="Analyze Skill Gaps"
            onReset={() => {
              setCurrentRole('');
              setTargetRole('');
              setSkills('');
              setResult(null);
              setError('');
            }}
            onSample={() => {
              setCurrentRole('Junior Developer');
              if (options.target_roles?.length) setTargetRole(options.target_roles[0]);
              setSkills('Python, Git, Basic SQL');
            }}
          />
        </form>
      </Card>

      <Card>
        <CardTitle
          icon={ListChecks}
          iconBg="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
          subtitle="Readiness score and missing competencies"
        >
          Gap Diagnosis &amp; Action Plan
        </CardTitle>
        <ErrorBanner error={error} />
        {loading && <ResultSpinner message="Analyzing Skill Gap & Readiness..." />}
        {!loading && !result && (
          <EmptyState
            icon={ListChecks}
            title="No gap report yet"
            description="Enter your current role and existing skills to see readiness percentage and missing skills."
          />
        )}
        {!loading && result && (
          <div className="space-y-4">
            <div className="flex justify-end">
              <CopyButton
                label="Copy Plan"
                text={`Readiness: ${result.readiness_percentage}%\nMissing Skills: ${(result.missing_skills || []).join(', ')}\nStrategy: ${result.recommended_resources}`}
              />
            </div>
            <ScoreProgress label="Role Readiness" value={result.readiness_percentage} max={100} tone="primary" />
            <div className="grid gap-3 sm:grid-cols-2">
              <MetricTile
                label="Readiness Score"
                value={`${result.readiness_percentage}%`}
                tone="primary"
              />
              <MetricTile
                label="Est. Time to Bridge"
                value={`${result.estimated_months_to_close_gap} Months`}
                tone="cyan"
              />
            </div>

            <div>
              <div className="mb-2 text-xs font-semibold text-slate-600 dark:text-slate-400">
                Missing Critical Skills
              </div>
              <div className="flex flex-wrap gap-2">
                {(result.missing_skills || []).map((skill) => (
                  <Badge key={skill} tone="danger">
                    {skill}
                  </Badge>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 text-xs leading-relaxed text-slate-700 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-300">
              <strong className="mb-1 block text-slate-900 dark:text-slate-100">Recommended Learning Strategy:</strong>
              {result.recommended_resources}
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
