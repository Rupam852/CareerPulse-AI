import { useState } from 'react';
import { Brain, Compass, Target } from 'lucide-react';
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
  ResultSpinner,
  SelectBox,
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
  const [workStyle, setWorkStyle] = useState('');
  const [interests, setInterests] = useState('');
  const [skills, setSkills] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [matches, setMatches] = useState(null);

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
            <SelectBox value={education} onChange={(e) => setEducation(e.target.value)} placeholder="Choose education level...">
              {(options.education_levels || []).map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </SelectBox>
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
            <SelectBox value={workStyle} onChange={(e) => setWorkStyle(e.target.value)} placeholder="Choose work style...">
              {WORK_STYLES.map((style) => (
                <option key={style} value={style}>
                  {style}
                </option>
              ))}
            </SelectBox>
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

          <FormActions
            loading={loading}
            icon={Brain}
            submitLabel="Find Ideal Career Paths"
            onReset={() => {
              setEducation('');
              setYearsExp('');
              setWorkStyle('');
              setInterests('');
              setSkills('');
              setMatches(null);
              setError('');
            }}
            onSample={() => {
              if (options.education_levels?.length) setEducation(options.education_levels[0]);
              setYearsExp('2');
              setWorkStyle(WORK_STYLES[0]);
              setInterests('Technology, Data Analysis, Problem Solving');
              setSkills('Python, SQL, Statistics, Excel');
            }}
          />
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
            <div className="flex justify-end">
              <CopyButton
                label="Copy Matches"
                text={matches.map((m, i) => `#${i + 1} ${m.career_title} (${m.match_score}%): ${m.reasoning}`).join('\n')}
              />
            </div>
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
