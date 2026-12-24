import { useRef, useState } from 'react';
import { Award, ListChecks, Medal, MessageSquare, PlayCircle } from 'lucide-react';
import { apiPost, getApiKey } from '../lib/api';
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
  const [category, setCategory] = useState('');
  const [questionsData, setQuestionsData] = useState(null);
  const [qLoading, setQLoading] = useState(false);
  const [qError, setQError] = useState('');

  const [activeQuestion, setActiveQuestion] = useState('');
  const [candidateAnswer, setCandidateAnswer] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState('All');
  const [evalResult, setEvalResult] = useState(null);
  const [evalLoading, setEvalLoading] = useState(false);
  const [evalError, setEvalError] = useState('');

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
            <SelectBox value={role} onChange={(e) => setRole(e.target.value)} placeholder="Choose job title...">
              {(options.job_titles || []).map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </SelectBox>
          </FormField>

          <FormField label="Question Category Filter">
            <SelectBox value={category} onChange={(e) => setCategory(e.target.value)} placeholder="Choose question category...">
              {CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </SelectBox>
          </FormField>

          <FormActions
            loading={qLoading}
            icon={PlayCircle}
            submitLabel="Fetch 10+ Question Bank"
            onReset={() => {
              setRole('');
              setCategory('');
              setQuestionsData(null);
              setActiveQuestion('');
              setDifficultyFilter('All');
              setQError('');
            }}
          />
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

            <FormActions
              loading={evalLoading}
              icon={Medal}
              submitLabel="Grade Answer"
              variant="emerald"
              onReset={() => {
                setCandidateAnswer('');
                setEvalResult(null);
                setEvalError('');
              }}
            />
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
            <ScoreProgress label="Answer Score" value={evalResult.score_out_of_10} max={10} tone="success" />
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
              <div className="flex items-center justify-between gap-2">
                <strong className="text-cyan-600 dark:text-cyan-400">Model Answer:</strong>
                <CopyButton text={evalResult.ideal_model_answer} label="Copy" />
              </div>
              <div className="mt-1.5 text-slate-700 dark:text-slate-300">{evalResult.ideal_model_answer}</div>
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
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                Showing {questionsData.questions?.length || 0} Questions for &quot;{questionsData.job_title}&quot;
              </div>
              <div className="flex flex-wrap gap-1">
                {['All', 'Easy', 'Medium', 'Hard'].map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setDifficultyFilter(lvl)}
                    className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                      difficultyFilter === lvl
                        ? 'bg-indigo-600 text-white'
                        : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400 dark:hover:bg-slate-800'
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>
            {(questionsData.questions || [])
              .filter((q) => difficultyFilter === 'All' || q.difficulty_level === difficultyFilter)
              .map((q, idx) => {
                const isActive = activeQuestion === q.question_text;
                return (
                  <button
                    key={`${q.question_text}-${idx}`}
                    type="button"
                    onClick={() => {
                      setActiveQuestion(q.question_text);
                      answerRef.current?.focus();
                    }}
                    className={`w-full rounded-xl border border-l-4 border-l-indigo-600 p-3.5 text-left transition ${
                      isActive
                        ? 'border-indigo-500 bg-indigo-500/5 ring-2 ring-indigo-500/20 dark:bg-indigo-500/10'
                        : 'border-slate-200/90 bg-slate-50/70 hover:border-indigo-500/50 dark:border-slate-800 dark:bg-slate-950/50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <Badge tone={q.difficulty_level === 'Hard' ? 'danger' : q.difficulty_level === 'Medium' ? 'warning' : 'success'}>
                        Q{idx + 1}: {q.question_type} • {q.difficulty_level}
                      </Badge>
                      <span className="font-semibold text-indigo-600 dark:text-indigo-400">
                        {isActive ? 'Selected' : 'Practice'}
                      </span>
                    </div>
                    <div className="mt-2 text-sm font-semibold text-slate-900 dark:text-slate-100">{q.question_text}</div>
                    <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      <strong>Key Concepts:</strong> {q.key_evaluation_points}
                    </div>
                  </button>
                );
              })}
          </div>
        )}
      </Card>
    </div>
  );
}
