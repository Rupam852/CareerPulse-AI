import { useEffect, useState } from 'react';
import { Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
} from 'chart.js';
import { BarChart3, Sliders, Sparkles } from 'lucide-react';
import { apiPost } from '../lib/api';
import {
  Card,
  CardTitle,
  ErrorBanner,
  FormField,
  ResultSpinner,
  SubmitButton,
  inputClass,
} from '../components/UiPrimitives';

ChartJS.register(BarElement, CategoryScale, LinearScale, Tooltip, Legend);

export default function SalaryPage({ options }) {
  const [industry, setIndustry] = useState('');
  const [jobTitle, setJobTitle] = useState('');
  const [yearsExp, setYearsExp] = useState('3');
  const [education, setEducation] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  useEffect(() => {
    if (options.industries?.length && !industry) setIndustry(options.industries[0]);
    if (options.job_titles?.length && !jobTitle) setJobTitle(options.job_titles[0]);
    if (options.education_levels?.length && !education) setEducation(options.education_levels[0]);
  }, [options, industry, jobTitle, education]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const data = await apiPost('/api/salary-prediction', {
        industry,
        job_title: jobTitle,
        years_experience: parseFloat(yearsExp) || 0,
        education_level: education,
      });
      setResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const chartData = result
    ? {
        labels: ['Min Est.', 'Predicted', 'Max Est.'],
        datasets: [
          {
            label: 'Salary (₹ Lakhs)',
            data: [
              Number((result.min_salary_inr / 100000).toFixed(2)),
              Number((result.predicted_salary_inr / 100000).toFixed(2)),
              Number((result.max_salary_inr / 100000).toFixed(2)),
            ],
            backgroundColor: ['rgba(6, 182, 212, 0.6)', 'rgba(99, 102, 241, 0.85)', 'rgba(16, 185, 129, 0.6)'],
            borderRadius: 8,
          },
        ],
      }
    : null;

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <Card>
        <CardTitle icon={Sliders}>Input Candidate Profile</CardTitle>
        <form onSubmit={handleSubmit}>
          <FormField label="Industry">
            <select className={inputClass} value={industry} onChange={(e) => setIndustry(e.target.value)}>
              {(options.industries || []).map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </FormField>

          <FormField label="Job Title">
            <select className={inputClass} value={jobTitle} onChange={(e) => setJobTitle(e.target.value)}>
              {(options.job_titles || []).map((item) => (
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
              step="0.5"
              onChange={(e) => setYearsExp(e.target.value)}
            />
          </FormField>

          <FormField label="Education Level">
            <select className={inputClass} value={education} onChange={(e) => setEducation(e.target.value)}>
              {(options.education_levels || []).map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </FormField>

          <SubmitButton loading={loading} icon={Sparkles}>
            Predict Salary Range
          </SubmitButton>
        </form>
      </Card>

      <Card>
        <CardTitle icon={BarChart3} iconColor="text-emerald-500">
          ML Salary Estimate
        </CardTitle>
        <ErrorBanner error={error} />
        {loading && <ResultSpinner message="Calculating Salary Estimate..." />}
        {!loading && result && (
          <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/50">
            <div>
              <div className="text-xs text-slate-500 dark:text-slate-400">Estimated Annual Package (INR &amp; USD)</div>
              <div className="mt-1 text-3xl font-extrabold text-indigo-600 dark:text-indigo-400">
                {result.formatted_salary_inr}
              </div>
              <div className="mt-1 text-xs font-medium text-cyan-600 dark:text-cyan-400">
                Equivalent USD: {result.formatted_salary_usd}
              </div>
              <div className="mt-2 text-sm text-slate-700 dark:text-slate-300">
                Confidence Range:{' '}
                <strong className="text-emerald-600 dark:text-emerald-400">{result.range_inr}</strong>
              </div>
            </div>
            {chartData && (
              <div className="h-48">
                <Bar
                  data={chartData}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    scales: { y: { ticks: { callback: (v) => `₹${v} L` } } },
                  }}
                />
              </div>
            )}
          </div>
        )}
      </Card>
    </div>
  );
}
