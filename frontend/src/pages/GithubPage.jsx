import { useState } from 'react';
import { Flame, GitFork, Github, Medal, Star, Users } from 'lucide-react';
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
  InsightSection,
  MetricTile,
  ResultSpinner,
  ScoreProgress,
  inputClass,
} from '../components/UiPrimitives';

export default function GithubPage() {
  const [username, setUsername] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState(() => getHistory('github'));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!username.trim()) return;
    setLoading(true);
    setError('');
    try {
      const data = await apiPost('/api/github-live-review', {
        username_or_url: username.trim(),
        api_key: getApiKey(),
      });
      setResult(data);
      setHistory(saveHistory('github', `@${data.raw_metrics?.github_username || username.trim()}`, data));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const metrics = result?.raw_metrics || {};
  const devScore = result?.developer_score || result?.profile_score || 75;
  const devTier = result?.developer_tier || result?.review_rating || 'Active Contributor';
  const codeGrade = result?.code_quality_grade || 'A';
  const topTechs = result?.top_technologies || metrics.top_languages || [];

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <Card className="no-print">
        <CardTitle
          icon={Github}
          iconBg="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
          subtitle="Real-time GitHub REST API + AI code audit"
        >
          Live GitHub Profile &amp; Repos Fetcher
        </CardTitle>
        <form onSubmit={handleSubmit}>
          <FormField label="GitHub Username or URL">
            <input
              type="text"
              required
              className={inputClass}
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter GitHub username or profile URL"
            />
          </FormField>
          <FormActions
            loading={loading}
            icon={Github}
            submitLabel="Fetch Live GitHub Stats & Audit"
            variant="emerald"
            onReset={() => {
              setUsername('');
              setResult(null);
              setError('');
            }}
            onSample={() => setUsername('torvalds')}
          />
        </form>

        <HistoryPanel
          items={history}
          onSelect={(saved) => setResult(saved)}
          onClear={() => setHistory(clearHistory('github'))}
        />
      </Card>

      <Card className="print-area">
        <CardTitle
          icon={Medal}
          iconBg="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
          subtitle="Developer score, grade & repository insights"
        >
          Live Developer Audit &amp; Stats
        </CardTitle>
        <ErrorBanner error={error} />
        {loading && <ResultSpinner message="Fetching Live GitHub Data & AI Audit..." />}
        {!loading && !result && (
          <EmptyState
            icon={Github}
            title="No repository audit yet"
            description="Enter any public GitHub username or profile URL to analyze repositories, stars, and code quality."
          />
        )}
        {!loading && result && (
          <div className="space-y-4">
            <div className="flex justify-end gap-2">
              <CopyButton
                label="Copy Audit"
                text={`Developer Score: ${devScore}/100 (Grade ${codeGrade} • ${devTier})\nStrengths: ${result.strengths}\nGaps: ${result.weaknesses}\nRoadmap: ${result.improvement_suggestions}`}
              />
              <ExportPdfButton />
            </div>

            <div className="flex items-center gap-4 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-950/50">
              {metrics.avatar_url && (
                <img
                  src={metrics.avatar_url}
                  alt={metrics.github_username}
                  className="h-14 w-14 rounded-full border-2 border-emerald-500 object-cover"
                />
              )}
              <div>
                <h4 className="font-display font-bold text-slate-900 dark:text-slate-100">
                  {metrics.full_name || metrics.github_username}
                </h4>
                <div className="text-xs text-slate-500 dark:text-slate-400">@{metrics.github_username}</div>
                {metrics.bio && <div className="mt-1 text-xs text-slate-700 dark:text-slate-300">&quot;{metrics.bio}&quot;</div>}
              </div>
            </div>

            <ScoreProgress label="Developer Score" value={devScore} max={100} tone="success" />
            <div className="grid gap-3 sm:grid-cols-3">
              <MetricTile label="Developer Score" value={`${devScore}/100`} tone="primary" />
              <MetricTile label="Code Grade" value={codeGrade} tone="success" />
              <MetricTile label="Developer Tier" value={devTier} tone="cyan" />
            </div>

            <div className="flex flex-wrap gap-2">
              <Badge tone="success" icon={GitFork}>
                Repos: {metrics.public_repos}
              </Badge>
              <Badge tone="warning" icon={Star}>
                Stars: {metrics.total_stars}
              </Badge>
              <Badge tone="primary" icon={Users}>
                Followers: {metrics.followers}
              </Badge>
              <Badge tone="cyan" icon={Flame}>
                Top Repo: {metrics.top_repository}
              </Badge>
            </div>

            {topTechs.length > 0 && (
              <div>
                <div className="mb-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                  Detected Technologies
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {topTechs.map((t) => (
                    <Badge key={t} tone="neutral">
                      {t}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-3">
              <InsightSection title="Engineering Strengths" content={result.strengths} tone="success" />
              <InsightSection title="Gaps & Weaknesses" content={result.weaknesses} tone="danger" />
              <InsightSection title="Actionable Growth Guidelines" content={result.improvement_suggestions} tone="info" />
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
