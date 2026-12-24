import { useRef, useState } from 'react';
import { BarChart2, CloudUpload, FileText, ShieldCheck } from 'lucide-react';
import { apiPost, apiUpload, getApiKey } from '../lib/api';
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
  inputClass,
} from '../components/UiPrimitives';

export default function ResumePage() {
  const fileInputRef = useRef(null);
  const [targetRole, setTargetRole] = useState('');
  const [resumeText, setResumeText] = useState('');
  const [fileStatus, setFileStatus] = useState('');
  const [dragOver, setDragOver] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  const handleFile = async (file) => {
    if (!file) return;
    setFileStatus(`Extracting text & evaluating ATS for: ${file.name}...`);
    setLoading(true);
    setError('');

    const formData = new FormData();
    formData.append('file', file);
    formData.append('target_job_title', targetRole);
    if (getApiKey()) formData.append('api_key', getApiKey());

    try {
      const data = await apiUpload('/api/resume-upload', formData);
      setResumeText(data.extracted_preview || '');
      setFileStatus(`Uploaded: ${file.name} (${data.word_count} words extracted)`);
      setResult(data);
    } catch (err) {
      setFileStatus('');
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const data = await apiPost('/api/resume-analysis', {
        target_job_title: targetRole,
        resume_text: resumeText,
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
        <CardTitle icon={FileText} subtitle="Upload PDF/DOCX or paste resume text">
          Resume ATS &amp; Document Upload
        </CardTitle>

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
          className={`mb-4 flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-6 text-center transition ${
            dragOver
              ? 'border-indigo-500 bg-indigo-500/10'
              : 'border-slate-300 bg-slate-50/70 hover:border-indigo-500/60 dark:border-slate-700 dark:bg-slate-950/50'
          }`}
        >
          <CloudUpload className="mb-2 h-7 w-7 text-indigo-600 dark:text-indigo-400" />
          <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Click or Drag Resume File (.pdf, .docx, .txt)
          </div>
          <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">Automatic text extraction</div>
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
          <FormField label="Target Job Title">
            <input
              type="text"
              className={inputClass}
              value={targetRole}
              placeholder="Data Scientist"
              onChange={(e) => setTargetRole(e.target.value)}
            />
          </FormField>

          <FormField label="Resume Text / Summary" hint="Auto-populated from upload">
            <textarea
              className={inputClass}
              rows={6}
              placeholder="Paste your resume text or upload file above..."
              value={resumeText}
              onChange={(e) => setResumeText(e.target.value)}
            />
          </FormField>

          <FormActions
            loading={loading}
            icon={ShieldCheck}
            submitLabel="Run ATS & Resume Audit"
            onReset={() => {
              setTargetRole('');
              setResumeText('');
              setFileStatus('');
              setResult(null);
              setError('');
            }}
          />
        </form>
      </Card>

      <Card>
        <CardTitle
          icon={BarChart2}
          iconBg="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
          subtitle="Compatibility score, strengths & improvements"
        >
          ATS Score &amp; AI Analysis
        </CardTitle>
        <ErrorBanner error={error} />
        {loading && <ResultSpinner message="Evaluating Resume for ATS Compatibility..." />}
        {!loading && !result && (
          <EmptyState
            icon={BarChart2}
            title="No resume evaluated yet"
            description="Upload a PDF/DOCX resume or paste your text to receive an instant ATS compatibility audit."
          />
        )}
        {!loading && result && (
          <div className="space-y-4">
            <div className="flex justify-end">
              <CopyButton
                label="Copy Report"
                text={`ATS Score: ${result.ats_score}/100 (${result.overall_rating})\nStrengths: ${result.strengths}\nImprovements: ${result.weaknesses}\nAction Plan: ${result.improvement_suggestions}`}
              />
            </div>
            <ScoreProgress label="ATS Compatibility" value={result.ats_score} max={100} tone="primary" />
            <div className="grid gap-3 sm:grid-cols-2">
              <MetricTile label="ATS Compatibility" value={`${result.ats_score}/100`} tone="primary" />
              <MetricTile label="Overall Rating" value={result.overall_rating} tone="success" />
            </div>
            <div className="space-y-2.5 rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 text-xs leading-relaxed dark:border-slate-800 dark:bg-slate-950/50">
              <p className="text-emerald-700 dark:text-emerald-300">
                <strong>Strengths:</strong> {result.strengths}
              </p>
              <p className="text-rose-700 dark:text-rose-300">
                <strong>Areas to Improve:</strong> {result.weaknesses}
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
