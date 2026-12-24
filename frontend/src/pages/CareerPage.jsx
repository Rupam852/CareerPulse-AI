import { useEffect, useState } from 'react';
import { Brain, Compass, Target } from 'lucide-react';
import { apiPost } from '../lib/api';
import {
  Badge,
  Card,
  CardTitle,
  EmptyState,
  ErrorBanner,
  FormField,
  ResultSpinner,
  SubmitButton,
  inputClass,
} from '../components/UiPrimitives';

const WORK_STYLES = [
  'Independent / Self-directed',
  'Collaborative / Team-oriented',
  'Fast-paced / Startup',
  'Structured / Corporate',
];

export default function CareerPage({ options }) {
  const [education, setEducation] = useState('');
  const [yearsExp, setYearsExp] = useState('');
  const [workStyle, setWorkStyle] = useState(WORK_STYLES[0]);
  const [interests, setInterests] = useState('');
  const [skills, setSkills] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [matches, setMatches] = useState(null);

  useEffect(() => {
    if (options.education_levels?.length && !education) setEducation(options.education_levels[0]);
  }, [options, education]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const data = await apiPost('/api/career-recommendation', {
        education_level: education,
        years_experience: parseFloat(yearsExp) || 0,
        work_style: workStyle,
        interests,
        current_skills: skills,
      });
      setMatches(data.all_matches || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <Card>
        <CardTitle icon={Compass} subtitle="TF-IDF similarity matching on your background">
          Your Career Profile
        </CardTitle>
        <form onSubmit={handleSubmit}>
          <FormField label="Education Level">
            <select className={inputClass} value={education} onChange={(e) => setEducation(e.target.value)}>
              {(options.education_levels || []).map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </FormField>

          <FormField label="Years of Experience">
            <input
              type="number"
              className={inputClass}
              value={yearsExp}
              min="0"
              max="40"
              placeholder="2"
              onChange={(e) => setYearsExp(e.target.value)}
            />
          </FormField>

          <FormField label="Preferred Work Style">
            <select className={inputClass} value={workStyle} onChange={(e) => setWorkStyle(e.target.value)}>
              {WORK_STYLES.map((style) => (
                <option key={style} value={style}>
                  {style}
                </option>
              ))}
            </select>
          </FormField>

          <FormField label="Interests & Passions">
            <input
              type="text"
              className={inputClass}
              value={interests}
              placeholder="Technology, Data Analysis, Problem Solving"
              onChange={(e) => setInterests(e.target.value)}
            />
          </FormField>

          <FormField label="Current Skills" hint="Comma separated">
            <input
              type="text"
              className={inputClass}
              value={skills}
              placeholder="Python, SQL, Statistics, Excel"
              onChange={(e) => setSkills(e.target.value)}
            />
          </FormField>

          <SubmitButton loading={loading} icon={Brain}>
            Find Ideal Career Paths
          </SubmitButton>
        </form>
      </Card>

      <Card>
        <CardTitle
          icon={Target}
          iconBg="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
          subtitle="Top ML-ranked career tracks"
        >
          Recommended Matches
        </CardTitle>
        <ErrorBanner error={error} />
        {loading && <ResultSpinner message="Matching Best Career Paths..." />}
        {!loading && !matches && (
          <EmptyState
            icon={Target}
            title="Ready to match"
            description="Fill in your skills and interests to discover top matching career paths with confidence scores."
          />
        )}
        {!loading && matches && (
          <div className="space-y-3">
            {matches.map((item, idx) => (
              <div
                key={`${item.career_title}-${idx}`}
                className="rounded-xl border border-slate-200 border-l-4 border-l-indigo-600 bg-slate-50/70 p-4 dark:border-slate-800 dark:border-l-indigo-400 dark:bg-slate-950/50"
              >
                <div className="flex items-center justify-between gap-2">
                  <h4 className="font-display text-sm font-bold text-slate-900 dark:text-slate-100">
                    #{idx + 1} {item.career_title}
                  </h4>
                  <Badge tone="success" className="font-mono-num">
                    {item.match_score}% Match
                  </Badge>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">{item.reasoning}</p>
                <div className="mt-2 text-xs font-medium text-cyan-600 dark:text-cyan-400">
                  Alternative: {item.alternative_recommendation}
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
