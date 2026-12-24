import { useState } from 'react';
import { Flame, GitFork, Github, Medal, Star, Users } from 'lucide-react';
import { apiPost, getApiKey } from '../lib/api';
import {
  Card,
  CardTitle,
  ErrorBanner,
  FormField,
  ResultSpinner,
  SubmitButton,
  inputClass,
} from '../components/UiPrimitives';

export default function GithubPage() {
  const [username, setUsername] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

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
      <Card>
        <CardTitle icon={Github}>Live GitHub Profile &amp; Repos Fetcher</CardTitle>
        <form onSubmit={handleSubmit}>
          <FormField label="GitHub Username or URL">
            <input
              type="text"
              className={inputClass}
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="e.g. Rupam852 or torvalds or https://github.com/username"
            />
          </FormField>
          <SubmitButton loading={loading} icon={Github} gradient="from-emerald-600 to-green-600">
            Fetch Live GitHub Stats &amp; Audit
          </SubmitButton>
        </form>
      </Card>

      <Card>
        <CardTitle icon={Medal} iconColor="text-emerald-500">
          Live Developer Audit &amp; Stats
        </CardTitle>
        <ErrorBanner error={error} />
        {loading && <ResultSpinner message="Fetching Live GitHub Data & AI Audit..." />}
        {!loading && result && (
          <div className="space-y-4">
            <div className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
              Evaluated via: {result.source || 'Live GitHub API'}
            </div>

            <div className="flex items-center gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-950/50">
              {metrics.avatar_url && (
                <img
                  src={metrics.avatar_url}
                  alt={metrics.github_username}
                  className="h-14 w-14 rounded-full border-2 border-emerald-500 object-cover"
                />
              )}
              <div>
                <h4 className="font-bold text-slate-900 dark:text-slate-100">
                  {metrics.full_name || metrics.github_username}
                </h4>
                <div className="text-xs text-slate-500 dark:text-slate-400">@{metrics.github_username}</div>
                {metrics.bio && <div className="mt-1 text-xs text-slate-700 dark:text-slate-300">&quot;{metrics.bio}&quot;</div>}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-6">
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">Developer Score</div>
                <div className="text-3xl font-extrabold text-indigo-600 dark:text-indigo-400">
                  {devScore} <span className="text-sm font-normal text-slate-400">/ 100</span>
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">Code Grade</div>
                <div className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">{codeGrade}</div>
              </div>
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">Developer Tier</div>
                <div className="text-sm font-bold text-cyan-600 dark:text-cyan-400">{devTier}</div>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 text-xs font-medium">
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-3 py-1 text-emerald-600 dark:text-emerald-400">
                <GitFork className="h-3.5 w-3.5" /> Repos: {metrics.public_repos}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-3 py-1 text-amber-600 dark:text-amber-400">
                <Star className="h-3.5 w-3.5" /> Stars: {metrics.total_stars}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-indigo-500/15 px-3 py-1 text-indigo-600 dark:text-indigo-400">
                <Users className="h-3.5 w-3.5" /> Followers: {metrics.followers}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-cyan-500/15 px-3 py-1 text-cyan-600 dark:text-cyan-400">
                <Flame className="h-3.5 w-3.5" /> Top Repo: {metrics.top_repository}
              </span>
            </div>

            {topTechs.length > 0 && (
              <div>
                <div className="mb-1.5 text-xs text-slate-500 dark:text-slate-400">Detected Technologies:</div>
                <div className="flex flex-wrap gap-1.5">
                  {topTechs.map((t) => (
                    <span
                      key={t}
                      className="rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-xs dark:border-slate-700 dark:bg-slate-800"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-xs leading-relaxed dark:border-slate-800 dark:bg-slate-950/50">
              <p className="text-emerald-700 dark:text-emerald-300">
                <strong>Strengths:</strong> {result.strengths}
              </p>
              <p className="text-rose-700 dark:text-rose-300">
                <strong>Gaps &amp; Weaknesses:</strong> {result.weaknesses}
              </p>
              <p className="text-slate-700 dark:text-slate-300">
                <strong>Actionable Growth Roadmap:</strong> {result.improvement_suggestions}
              </p>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
