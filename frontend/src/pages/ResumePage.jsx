import { useRef, useState } from 'react';
import { BarChart2, CloudUpload, FileCheck2, FileText, ShieldCheck } from 'lucide-react';
import { apiPost, apiUpload, getApiKey } from '../lib/api';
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

export default function ResumePage() {
  const fileInputRef = useRef(null);
  const requestIdRef = useRef(0);
  const [mode, setMode] = useState('ats');
  const [targetRole, setTargetRole] = useState('');
  const [resumeText, setResumeText] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [fileStatus, setFileStatus] = useState('');
  const [dragOver, setDragOver] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState(() => getHistory('resume'));

  const handleFile = async (file) => {
    if (!file) return;
    const reqId = ++requestIdRef.current;
    setFileStatus(`Extracting text & evaluating ATS for: ${file.name}...`);
    setLoading(true);
    setError('');

    const formData = new FormData();
    formData.append('file', file);
    formData.append('target_job_title', targetRole || 'Software Engineer');
    if (getApiKey()) formData.append('api_key', getApiKey());

    try {
      const data = await apiUpload('/api/resume-upload', formData);
      if (reqId !== requestIdRef.current) return;
      const fullText = data.extracted_text || data.extracted_preview || '';
      setResumeText(fullText);
      setFileStatus(`Uploaded: ${file.name} (${data.word_count} words extracted)`);
      setMode('ats');
      const payload = { _type: 'ats', ...data };
      setResult(payload);
      setHistory(saveHistory('resume', `ATS: ${file.name}`, payload, `ats:${file.name}:${targetRole || 'default'}`));
    } catch (err) {
      if (reqId !== requestIdRef.current) return;
      setFileStatus('');
      setError(err.message);
    } finally {
      if (reqId === requestIdRef.current) setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const reqId = ++requestIdRef.current;
    setLoading(true);
    setError('');
    try {
      if (mode === 'jd') {
        const data = await apiPost('/api/jd-match', {
          resume_text: resumeText,
          job_description: jobDescription,
          api_key: getApiKey(),
        });
        if (reqId !== requestIdRef.current) return;
        const payload = { _type: 'jd', ...data };
        setResult(payload);
        const jdKey = `jd:${jobDescription.trim().slice(0, 40)}:${resumeText.trim().slice(0, 40)}`;
        setHistory(saveHistory('resume', `JD Match (${data.match_percentage}%)`, payload, jdKey));
      } else {
        const data = await apiPost('/api/resume-analysis', {
          target_job_title: targetRole,
          resume_text: resumeText,
          api_key: getApiKey(),
        });
        if (reqId !== requestIdRef.current) return;
        const payload = { _type: 'ats', ...data };
        setResult(payload);
        const atsKey = `ats:${targetRole}:${resumeText.trim().slice(0, 40)}`;
        setHistory(saveHistory('resume', `ATS: ${targetRole || 'Resume'}`, payload, atsKey));
      }
    } catch (err) {
      if (reqId !== requestIdRef.current) return;
      setError(err.message);
    } finally {
      if (reqId === requestIdRef.current) setLoading(false);
    }
  };

  const switchMode = (nextMode) => {
    requestIdRef.current += 1;
    setMode(nextMode);
    setLoading(false);
    setError('');
    setResult(null);
  };

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <Card className="no-print">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <CardTitle icon={FileText} subtitle="ATS Audit or Job Description keyword match">
            Resume Analyzer
          </CardTitle>
          <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-1 dark:border-slate-800 dark:bg-slate-950">
            <button
              type="button"
              onClick={() => switchMode('ats')}
              className={`rounded-lg px-3 py-1 text-xs font-semibold transition ${
                mode === 'ats'
                  ? 'bg-white text-slate-900 shadow-2xs dark:bg-slate-800 dark:text-white'
                  : 'text-slate-500 hover:text-slate-900 dark:text-slate-400'
              }`}
            >
              ATS Audit
            </button>
            <button
              type="button"
              onClick={() => switchMode('jd')}
              className={`rounded-lg px-3 py-1 text-xs font-semibold transition ${
                mode === 'jd'
                  ? 'bg-white text-slate-900 shadow-2xs dark:bg-slate-800 dark:text-white'
                  : 'text-slate-500 hover:text-slate-900 dark:text-slate-400'
              }`}
            >
              JD Match
            </button>
          </div>
        </div>

        <div
          role="button"
          tabIndex={0}
          onClick={() => fileInputRef.current?.click()}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') fileInputRef.current?.click();
          }}
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragOver(false);
            if (e.dataTransfer.files.length) handleFile(e.dataTransfer.files[0]);
          }}
          className={`mb-4 flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-5 text-center transition ${
            dragOver
              ? 'border-indigo-500 bg-indigo-500/10'
              : 'border-slate-300 bg-slate-50/70 hover:border-indigo-500/60 dark:border-slate-700 dark:bg-slate-950/50'
          }`}
        >
          <CloudUpload className="mb-1.5 h-6 w-6 text-indigo-600 dark:text-indigo-400" />
          <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Click or Drag Resume File (.pdf, .docx, .txt)
          </div>
          <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">Automatic text extraction</div>
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.docx,.doc,.txt"
            className="hidden"
            onChange={(e) => {
              if (e.target.files.length) handleFile(e.target.files[0]);
            }}
          />
        </div>

        {fileStatus && <div className="mb-3 text-xs font-medium text-emerald-600 dark:text-emerald-400">{fileStatus}</div>}

        <form onSubmit={handleSubmit}>
          {mode === 'ats' ? (
            <FormField label="Target Job Title">
              <input
                type="text"
                className={inputClass}
                value={targetRole}
                placeholder="Data Scientist"
                onChange={(e) => setTargetRole(e.target.value)}
              />
            </FormField>
          ) : (
            <FormField label="Target Job Description (JD)">
              <textarea
                className={inputClass}
                rows={4}
                required
                placeholder="Paste the job description you want to match against..."
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
              />
            </FormField>
          )}

          <FormField label="Resume Text / Summary" hint="Auto-populated from upload">
            <textarea
              className={inputClass}
              rows={5}
              placeholder="Paste your resume text or upload file above..."
              value={resumeText}
              onChange={(e) => setResumeText(e.target.value)}
            />
          </FormField>

          <FormActions
            loading={loading}
            icon={mode === 'jd' ? FileCheck2 : ShieldCheck}
            submitLabel={mode === 'jd' ? 'Compare Resume vs JD' : 'Run ATS & Resume Audit'}
            onReset={() => {
              requestIdRef.current += 1;
              setTargetRole('');
              setResumeText('');
              setJobDescription('');
              setFileStatus('');
              setLoading(false);
              setResult(null);
              setError('');
            }}
          />
        </form>

        <HistoryPanel
          items={history}
          onSelect={(saved) => {
            setMode(saved._type === 'jd' ? 'jd' : 'ats');
            setResult(saved);
          }}
          onClear={() => setHistory(clearHistory('resume'))}
        />
      </Card>

      <Card className="print-area">
        <CardTitle
          icon={BarChart2}
          iconBg="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
          subtitle={mode === 'jd' ? 'Keyword overlap & missing terms' : 'Compatibility score, strengths & improvements'}
        >
          {result?._type === 'jd' ? 'JD Keyword Match Report' : 'ATS Score & Analysis'}
        </CardTitle>
        <ErrorBanner error={error} />
        {loading && <ResultSpinner message="Evaluating Resume..." />}
        {!loading && !result && (
          <EmptyState
            icon={BarChart2}
            title="No evaluation yet"
            description="Upload a PDF/DOCX resume or switch to JD Match to compare your resume against a job description."
          />
        )}
        {!loading && result && result._type === 'jd' && (
          <div className="space-y-4">
            <div className="flex justify-end gap-2">
              <CopyButton
                label="Copy"
                text={`JD Match: ${result.match_percentage}%\nMatched: ${(result.matched_keywords || []).join(', ')}\nMissing: ${(result.missing_keywords || []).join(', ')}\nSuggestions: ${result.improvement_suggestions}`}
              />
              <ExportPdfButton />
            </div>
            <ScoreProgress label="JD Keyword Match" value={result.match_percentage} max={100} tone="success" />
            {result.matched_keywords?.length > 0 && (
              <div>
                <div className="mb-1.5 text-xs font-semibold text-slate-600 dark:text-slate-400">Matched Keywords</div>
                <div className="flex flex-wrap gap-1.5">
                  {result.matched_keywords.map((kw) => (
                    <Badge key={kw} tone="success">
                      {kw}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
            {result.missing_keywords?.length > 0 && (
              <div>
                <div className="mb-1.5 text-xs font-semibold text-slate-600 dark:text-slate-400">Missing Keywords</div>
                <div className="flex flex-wrap gap-1.5">
                  {result.missing_keywords.map((kw) => (
                    <Badge key={kw} tone="danger">
                      {kw}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
            <InsightSection title="Strengths" content={result.strengths} tone="success" />
            <InsightSection title="Gaps" content={result.weaknesses} tone="danger" />
            <InsightSection title="Tailoring Guidelines" content={result.improvement_suggestions} tone="info" />
          </div>
        )}
        {!loading && result && result._type !== 'jd' && (
          <div className="space-y-4">
            <div className="flex justify-end gap-2">
              <CopyButton
                label="Copy Report"
                text={`ATS Score: ${result.ats_score}/100 (${result.overall_rating})\nStrengths: ${result.strengths}\nImprovements: ${result.weaknesses}\nAction Plan: ${result.improvement_suggestions}`}
              />
              <ExportPdfButton />
            </div>
            <ScoreProgress label="ATS Compatibility" value={result.ats_score} max={100} tone="primary" />
            <div className="grid gap-3 sm:grid-cols-2">
              <MetricTile label="ATS Compatibility" value={`${result.ats_score}/100`} tone="primary" />
              <MetricTile label="Overall Rating" value={result.overall_rating} tone="success" />
            </div>
            <div className="space-y-3">
              <InsightSection title="Key Strengths" content={result.strengths} tone="success" />
              <InsightSection title="Areas to Improve" content={result.weaknesses} tone="danger" />
              <InsightSection title="Actionable Guidelines" content={result.improvement_suggestions} tone="info" />
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
