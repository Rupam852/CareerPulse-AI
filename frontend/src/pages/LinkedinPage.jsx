import { useState } from 'react';
import { Linkedin, Lock, Star } from 'lucide-react';
import { apiPost, getApiKey } from '../lib/api';
import {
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

export default function LinkedinPage() {
  const [url, setUrl] = useState('');
  const [headline, setHeadline] = useState('');
  const [summaryText, setSummaryText] = useState('');
  const [certs, setCerts] = useState('');
  const [projects, setProjects] = useState('');
  const [activity, setActivity] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const data = await apiPost('/api/linkedin-review', {
        linkedin_url: url,
        headline,
        summary_text: summaryText,
        certifications: certs,
        featured_projects: projects,
        post_activity: activity,
        api_key: getApiKey(),
      });
      setResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const score = result?.profile_completeness_score || result?.profile_score || result?.score || 82;
  const rating = result?.review_rating || result?.rating || 'All-Star Profile';
  const analyzedHeadline = result?.headline_analyzed || headline || 'Professional Member';
  const isAuthProtected = analyzedHeadline.includes('Protected by LinkedIn');

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <Card>
        <CardTitle
          icon={Linkedin}
          iconBg="bg-sky-500/10 text-sky-600 dark:text-sky-400"
          subtitle="SEO & recruiter-readiness profile audit"
        >
          Comprehensive LinkedIn Profile Audit
        </CardTitle>
        <form onSubmit={handleSubmit}>
          <FormField label="LinkedIn Profile URL or Handle">
            <input
              type="text"
              className={inputClass}
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://linkedin.com/in/username or username"
            />
          </FormField>

          <details className="mb-4 rounded-xl border border-slate-200/80 bg-slate-50/60 p-3.5 dark:border-slate-800 dark:bg-slate-950/40">
            <summary className="cursor-pointer text-xs font-semibold text-sky-600 dark:text-sky-400">
              Optional: Customize Headline, Certifications &amp; Projects for Deeper AI Audit
            </summary>
            <div className="mt-3">
              <FormField label="Profile Headline Text">
                <input
                  type="text"
                  className={inputClass}
                  value={headline}
                  onChange={(e) => setHeadline(e.target.value)}
                  placeholder="AI Research Engineer | Full Stack Developer"
                />
              </FormField>

              <FormField label="About / Summary Bio Text">
                <textarea
                  className={inputClass}
                  rows={3}
                  value={summaryText}
                  onChange={(e) => setSummaryText(e.target.value)}
                  placeholder="Paste your LinkedIn summary or bio here..."
                />
              </FormField>

              <FormField label="Certifications & Licenses">
                <input
                  type="text"
                  className={inputClass}
                  value={certs}
                  onChange={(e) => setCerts(e.target.value)}
                  placeholder="AWS Certified Developer, Coursera ML"
                />
              </FormField>

              <FormField label="Featured Projects & Links">
                <input
                  type="text"
                  className={inputClass}
                  value={projects}
                  onChange={(e) => setProjects(e.target.value)}
                  placeholder="AI Career Mentor, Portfolio Website"
                />
              </FormField>

              <FormField label="Post Activity & Engagement">
                <SelectBox
                  value={activity}
                  onChange={(e) => setActivity(e.target.value)}
                  placeholder="Choose post activity..."
                  required={false}
                >
                  <option value="Active (Weekly Tech Posts)">Active Tech Poster (Weekly updates &amp; articles)</option>
                  <option value="Occasional (Monthly Shares)">Occasional Contributor (Monthly posts/shares)</option>
                  <option value="Passive (Profile Only)">Passive Member (Profile updates only)</option>
                </SelectBox>
              </FormField>
            </div>
          </details>

          <FormActions
            loading={loading}
            icon={Linkedin}
            submitLabel="Audit LinkedIn Profile"
            variant="sky"
            onReset={() => {
              setUrl('');
              setHeadline('');
              setSummaryText('');
              setCerts('');
              setProjects('');
              setActivity('');
              setResult(null);
              setError('');
            }}
          />
        </form>
      </Card>

      <Card>
        <CardTitle
          icon={Star}
          iconBg="bg-amber-500/10 text-amber-600 dark:text-amber-400"
          subtitle="Completeness score & optimization tips"
        >
          Profile Score &amp; Recommendations
        </CardTitle>
        <ErrorBanner error={error} />
        {loading && <ResultSpinner message="Auditing LinkedIn Profile with AI..." />}
        {!loading && !result && (
          <EmptyState
            icon={Linkedin}
            title="No profile audited yet"
            description="Enter a LinkedIn profile URL or handle to receive completeness scoring and recruiter SEO tips."
          />
        )}
        {!loading && result && (
          <div className="space-y-4">
            <div className="flex justify-end">
              <CopyButton
                label="Copy Audit"
                text={`Completeness: ${score}% (${rating})\nStrengths: ${result.strengths}\nWeaknesses: ${result.weaknesses}\nAction Plan: ${result.improvement_suggestions}`}
              />
            </div>

            {isAuthProtected && (
              <div className="flex items-start gap-2 rounded-xl border border-indigo-500/30 bg-indigo-500/10 p-3 text-xs text-indigo-700 dark:text-indigo-300">
                <Lock className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
                <span>
                  LinkedIn protects profile text behind login walls. Expand Optional fields above to paste your real
                  headline &amp; bio for a deeper audit.
                </span>
              </div>
            )}

            <div className="rounded-xl border border-sky-500/25 bg-sky-500/5 p-4">
              <div className="flex items-center gap-3">
                {result.avatar_url && (
                  <img
                    src={result.avatar_url}
                    alt={result.full_name || result.linkedin_handle}
                    className="h-12 w-12 rounded-full border-2 border-sky-500 object-cover"
                  />
                )}
                <div>
                  <div className="text-sm font-bold text-slate-900 dark:text-slate-100">
                    {result.full_name || result.linkedin_handle}
                  </div>
                  <div className="text-xs text-sky-600 dark:text-sky-400">@{result.linkedin_handle}</div>
                </div>
              </div>
              <div className="mt-3 space-y-1 text-xs text-slate-700 dark:text-slate-300">
                <div>
                  <strong>Headline:</strong> &quot;{analyzedHeadline}&quot;
                </div>
                <div>
                  <strong>Bio Summary Depth:</strong> {result.summary_words_count || 0} words analyzed
                </div>
                <div>
                  <strong>Certifications:</strong> {result.certifications_analyzed || 'None provided'}
                </div>
                <div>
                  <strong>Featured Projects:</strong> {result.projects_analyzed || 'None provided'}
                </div>
                <div>
                  <strong>Activity Level:</strong> {result.activity_level || 'Active Member'}
                </div>
              </div>
            </div>

            <ScoreProgress label="Profile Completeness" value={score} max={100} tone="cyan" />
            <div className="grid gap-3 sm:grid-cols-2">
              <MetricTile label="Completeness Score" value={`${score}%`} tone="primary" />
              <MetricTile label="Rating" value={rating} tone="cyan" />
            </div>

            <div className="space-y-2 rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 text-xs leading-relaxed dark:border-slate-800 dark:bg-slate-950/50">
              <p className="text-emerald-700 dark:text-emerald-300">
                <strong>Strengths:</strong> {result.strengths}
              </p>
              <p className="text-rose-700 dark:text-rose-300">
                <strong>Weaknesses:</strong> {result.weaknesses}
              </p>
              <p className="text-slate-700 dark:text-slate-300">
                <strong>Action Plan:</strong> {result.improvement_suggestions}
              </p>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
