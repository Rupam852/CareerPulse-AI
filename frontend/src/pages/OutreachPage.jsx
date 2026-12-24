import { useRef, useState } from 'react';
import { Mail, Send, Sparkles } from 'lucide-react';
import { apiPost, getApiKey } from '../lib/api';
import { clearHistory, getHistory, saveHistory } from '../lib/history';
import {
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
  ResultSpinner,
  SelectBox,
  inputClass,
} from '../components/UiPrimitives';

const TONES = ['Formal Cover Letter', 'Recruiter LinkedIn DM', 'Cold Outreach Email'];

export default function OutreachPage() {
  const requestIdRef = useRef(0);
  const [targetRole, setTargetRole] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [tone, setTone] = useState('');
  const [resumeSummary, setResumeSummary] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState(() => getHistory('outreach'));

  const handleSubmit = async (e) => {
    e.preventDefault();
    const reqId = ++requestIdRef.current;
    setLoading(true);
    setError('');
    try {
      const data = await apiPost('/api/cover-letter', {
        target_role: targetRole,
        company_name: companyName,
        resume_summary: resumeSummary,
        tone,
        api_key: getApiKey(),
      });
      if (reqId !== requestIdRef.current) return;
      setResult(data);
      const dedupeKey = `${targetRole}:${companyName}:${tone}`;
      setHistory(saveHistory('outreach', `${targetRole} • ${tone}`, data, dedupeKey));
    } catch (err) {
      if (reqId !== requestIdRef.current) return;
      setError(err.message);
    } finally {
      if (reqId === requestIdRef.current) setLoading(false);
    }
  };

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <Card className="no-print">
        <CardTitle icon={Mail} subtitle="Generate tailored cover letters & recruiter messages">
          Outreach &amp; Cover Letter Setup
        </CardTitle>
        <form onSubmit={handleSubmit}>
          <FormField label="Target Role">
            <input
              type="text"
              required
              className={inputClass}
              value={targetRole}
              placeholder="Full Stack Engineer"
              onChange={(e) => setTargetRole(e.target.value)}
            />
          </FormField>

          <FormField label="Company Name" hint="Optional">
            <input
              type="text"
              className={inputClass}
              value={companyName}
              placeholder="Acme Tech"
              onChange={(e) => setCompanyName(e.target.value)}
            />
          </FormField>

          <FormField label="Message Format">
            <SelectBox value={tone} onChange={(e) => setTone(e.target.value)} placeholder="Choose message format...">
              {TONES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </SelectBox>
          </FormField>

          <FormField label="Your Background / Key Projects">
            <textarea
              required
              className={inputClass}
              rows={5}
              value={resumeSummary}
              placeholder="Summarize your skills, experience, and top projects..."
              onChange={(e) => setResumeSummary(e.target.value)}
            />
          </FormField>

          <FormActions
            loading={loading}
            icon={Send}
            submitLabel="Generate Outreach Draft"
            onReset={() => {
              requestIdRef.current += 1;
              setTargetRole('');
              setCompanyName('');
              setTone('');
              setResumeSummary('');
              setLoading(false);
              setResult(null);
              setError('');
            }}
            onSample={() => {
              setTargetRole('Full Stack Engineer');
              setCompanyName('Stripe');
              setTone('Recruiter LinkedIn DM');
              setResumeSummary('2+ years building React, TypeScript, and FastAPI web apps with ML integrations.');
            }}
          />
        </form>

        <HistoryPanel
          items={history}
          onSelect={(saved) => setResult(saved)}
          onClear={() => setHistory(clearHistory('outreach'))}
        />
      </Card>

      <Card className="print-area">
        <CardTitle
          icon={Sparkles}
          iconBg="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
          subtitle="Ready-to-send message & key highlights"
        >
          Generated Draft
        </CardTitle>
        <ErrorBanner error={error} />
        {loading && <ResultSpinner message="Writing Tailored Outreach Draft..." />}
        {!loading && !result && (
          <EmptyState
            icon={Mail}
            title="No draft generated yet"
            description="Enter your target role, format, and background to generate a tailored cover letter or recruiter DM."
          />
        )}
        {!loading && result && (
          <div className="space-y-4">
            <div className="flex justify-end gap-2">
              <CopyButton label="Copy Draft" text={`${result.subject_line}\n\n${result.content}`} />
              <ExportPdfButton />
            </div>

            {result.subject_line && (
              <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 px-4 py-3 text-xs dark:border-slate-800 dark:bg-slate-950/50">
                <span className="font-semibold text-slate-500 dark:text-slate-400">Subject / Hook: </span>
                <span className="font-bold text-slate-900 dark:text-slate-100">{result.subject_line}</span>
              </div>
            )}

            <div className="whitespace-pre-line rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 text-sm leading-relaxed text-slate-800 dark:border-slate-800 dark:bg-slate-950/50 dark:text-slate-200">
              {result.content}
            </div>

            <InsightSection title="Key Selling Points Used" content={result.key_highlights} tone="info" />
          </div>
        )}
      </Card>
    </div>
  );
}
