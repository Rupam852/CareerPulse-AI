import { useEffect, useRef, useState } from 'react';
import { Award, ListChecks, Medal, MessageSquare, PlayCircle } from 'lucide-react';
import { apiPost, getApiKey } from '../lib/api';
import {
  Badge,
  Card,
  CardTitle,
  EmptyState,
  ErrorBanner,
  FormField,
  MetricTile,
  ResultSpinner,
  SubmitButton,
  inputClass,
} from '../components/UiPrimitives';

const CATEGORIES = [
  { value: 'All Categories', label: 'All Types (LeetCode Coding, System Design, Tech & STAR)' },
  { value: 'LeetCode & Coding DSA', label: 'LeetCode & Data Structures / Algorithms' },
  { value: 'System Design & Architecture', label: 'System Design & Distributed Architecture' },
  { value: 'Technical Domain Deep Dive', label: 'Technical & Framework Deep Dive' },
  { value: 'Behavioral & Leadership', label: 'Behavioral STAR & Leadership Scenarios' },
];

export default function InterviewPage({ options }) {
  const answerRef = useRef(null);
  const [role, setRole] = useState('');
  const [category, setCategory] = useState('All Categories');
  const [questionsData, setQuestionsData] = useState(null);
  const [qLoading, setQLoading] = useState(false);
  const [qError, setQError] = useState('');

  const [activeQuestion, setActiveQuestion] = useState('');
  const [candidateAnswer, setCandidateAnswer] = useState('');
  const [evalResult, setEvalResult] = useState(null);
  const [evalLoading, setEvalLoading] = useState(false);
  const [evalError, setEvalError] = useState('');

  useEffect(() => {
    if (options.job_titles?.length && !role) setRole(options.job_titles[0]);
  }, [options, role]);

  const handleFetchQuestions = async (e) => {
    e.preventDefault();
    setQLoading(true);
    setQError('');
    try {
      const data = await apiPost('/api/interview-prep', {
        job_title: role,
        category,
        api_key: getApiKey(),
      });
      setQuestionsData(data);
      if (data.questions?.length) {
        setActiveQuestion(data.questions[0].question_text);
      }
    } catch (err) {
      setQError(err.message);
    } finally {
      setQLoading(false);
    }
  };

  const handleEvaluateAnswer = async (e) => {
    e.preventDefault();
    if (!candidateAnswer.trim()) {
      setEvalError('Please type your interview answer first!');
      return;
    }
    setEvalLoading(true);
    setEvalError('');
    try {
      const data = await apiPost('/api/interview-evaluate', {
        job_title: role,
        question_text: activeQuestion,
        candidate_answer: candidateAnswer,
        api_key: getApiKey(),
      });
      setEvalResult(data);
    } catch (err) {
      setEvalError(err.message);
    } finally {
      setEvalLoading(false);
    }
  };

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <Card>
        <CardTitle icon={MessageSquare} subtitle="Generate role-specific questions & grade answers">
          Target Role &amp; Practice Question
        </CardTitle>
        <form onSubmit={handleFetchQuestions} className="mb-6">
          <FormField label="Target Job Title">
            <select className={inputClass} value={role} onChange={(e) => setRole(e.target.value)}>
              {(options.job_titles || []).map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </FormField>

          <FormField label="Question Category Filter">
            <select className={inputClass} value={category} onChange={(e) => setCategory(e.target.value)}>
              {CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
          </FormField>

          <SubmitButton loading={qLoading} icon={PlayCircle}>
            Fetch 10+ AI Question Bank
          </SubmitButton>
        </form>

        <div className="border-t border-slate-200 pt-5 dark:border-slate-800">
          <CardTitle
            icon={Award}
            iconBg="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
            subtitle="Click any question or write your own"
          >
            Practice &amp; Grade Your Answer
          </CardTitle>
          <form onSubmit={handleEvaluateAnswer}>
            <FormField label="Active Interview Question">
              <input
                type="text"
                className={inputClass}
                value={activeQuestion}
                onChange={(e) => setActiveQuestion(e.target.value)}
                placeholder="Fetch a question first or type custom question..."
              />
            </FormField>

            <FormField label="Your Answer">
              <textarea
                ref={answerRef}
                className={inputClass}
                rows={5}
                value={candidateAnswer}
                onChange={(e) => setCandidateAnswer(e.target.value)}
                placeholder="Write your interview answer here..."
              />
            </FormField>

            <SubmitButton loading={evalLoading} icon={Medal} variant="emerald">
              Grade Answer with AI
            </SubmitButton>
          </form>
        </div>
      </Card>

      <Card>
        <CardTitle
          icon={ListChecks}
          iconBg="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
          subtitle="Interactive question bank & AI feedback"
        >
          Question List &amp; AI Answer Grade
        </CardTitle>
        <ErrorBanner error={qError || evalError} />

        {evalLoading && <ResultSpinner message="Grading Answer with AI Models..." />}
        {!evalLoading && evalResult && (
          <div className="mb-5 space-y-3 rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-4">
            <div className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
              Evaluated via: {evalResult.source || 'AI Engine'}
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <MetricTile label="Answer Score" value={`${evalResult.score_out_of_10} / 10`} tone="primary" />
              <MetricTile label="Performance Tier" value={evalResult.performance_tier} tone="success" />
            </div>
            <p className="text-xs text-emerald-700 dark:text-emerald-300">
              <strong>Strengths:</strong> {evalResult.strengths}
            </p>
            <p className="text-xs text-rose-700 dark:text-rose-300">
              <strong>Missing Key Points:</strong> {evalResult.missing_key_points}
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              <strong>Feedback:</strong> {evalResult.constructive_feedback}
            </p>
            <div className="rounded-lg border-l-4 border-cyan-500 bg-slate-900/5 p-3 text-xs leading-relaxed dark:bg-slate-950/70">
              <strong className="text-cyan-600 dark:text-cyan-400">Model Answer:</strong>
              <div className="mt-1 text-slate-700 dark:text-slate-300">{evalResult.ideal_model_answer}</div>
            </div>
          </div>
        )}

        {qLoading && <ResultSpinner message="Fetching 10+ AI Interview Question Bank..." />}
        {!qLoading && !questionsData && !evalResult && (
          <EmptyState
            icon={ListChecks}
            title="No questions loaded"
            description="Select a job title and category on the left to load 10+ interview and coding questions."
          />
        )}
        {!qLoading && questionsData && (
          <div className="space-y-2.5">
            <div className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              Showing {questionsData.questions?.length || 0} Questions for &quot;{questionsData.job_title}&quot;
            </div>
            {(questionsData.questions || []).map((q, idx) => (
              <button
                key={`${q.question_text}-${idx}`}
                type="button"
                onClick={() => {
                  setActiveQuestion(q.question_text);
                  answerRef.current?.focus();
                }}
                className="w-full rounded-xl border border-slate-200/90 border-l-4 border-l-indigo-600 bg-slate-50/70 p-3.5 text-left transition hover:border-indigo-500/50 dark:border-slate-800 dark:bg-slate-950/50"
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <Badge tone={q.difficulty_level === 'Hard' ? 'danger' : 'success'}>
                    Q{idx + 1}: {q.question_type} • {q.difficulty_level}
                  </Badge>
                  <span className="font-semibold text-indigo-600 dark:text-indigo-400">Practice</span>
                </div>
                <div className="mt-2 text-sm font-semibold text-slate-900 dark:text-slate-100">{q.question_text}</div>
                <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  <strong>Key Concepts:</strong> {q.key_evaluation_points}
                </div>
              </button>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
