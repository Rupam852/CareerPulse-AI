import { useState } from 'react';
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
import { clearHistory, getHistory, saveHistory } from '../lib/history';
import {
  Card,
  CardTitle,
  EmptyState,
  ErrorBanner,
  ExportPdfButton,
  FormActions,
  FormField,
  HistoryPanel,
  MetricTile,
  ResultSpinner,
  SelectBox,
  inputClass,
} from '../components/UiPrimitives';

ChartJS.register(BarElement, CategoryScale, LinearScale, Tooltip, Legend);

export default function SalaryPage({ options }) {
  const [industry, setIndustry] = useState('');
  const [jobTitle, setJobTitle] = useState('');
  const [yearsExp, setYearsExp] = useState('');
  const [education, setEducation] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState(() => getHistory('salary'));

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
      const dedupeKey = `${industry}:${jobTitle}:${yearsExp || 0}:${education}`;
      setHistory(saveHistory('salary', `${jobTitle} (${yearsExp || 0}y)`, data, dedupeKey));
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
            backgroundColor: ['rgba(8, 145, 178, 0.7)', 'rgba(79, 70, 229, 0.9)', 'rgba(5, 150, 105, 0.7)'],
            borderRadius: 8,
          },
        ],
      }
    : null;

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <Card className="no-print">
        <CardTitle icon={Sliders} subtitle="Configure role, experience & education">
          Input Candidate Profile
        </CardTitle>
        <form onSubmit={handleSubmit}>
          <FormField label="Industry">
            <SelectBox value={industry} onChange={(e) => setIndustry(e.target.value)} placeholder="Choose industry...">
              {(options.industries || []).map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </SelectBox>
          </FormField>

          <FormField label="Job Title">
            <SelectBox value={jobTitle} onChange={(e) => setJobTitle(e.target.value)} placeholder="Choose job title...">
              {(options.job_titles || []).map((item) => (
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
              step="0.5"
              placeholder="3"
              onChange={(e) => setYearsExp(e.target.value)}
            />
          </FormField>

          <FormField label="Education Level">
            <SelectBox value={education} onChange={(e) => setEducation(e.target.value)} placeholder="Choose education level...">
              {(options.education_levels || []).map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </SelectBox>
          </FormField>

          <FormActions
            loading={loading}
            icon={Sparkles}
            submitLabel="Predict Salary Range"
            onReset={() => {
              setIndustry('');
              setJobTitle('');
              setYearsExp('');
              setEducation('');
              setResult(null);
              setError('');
            }}
            onSample={() => {
              if (options.industries?.length) setIndustry(options.industries[0]);
              if (options.job_titles?.length) setJobTitle(options.job_titles[0]);
              if (options.education_levels?.length) setEducation(options.education_levels[0]);
              setYearsExp('3');
            }}
          />
        </form>

        <HistoryPanel
          items={history}
          onSelect={(saved) => setResult(saved)}
          onClear={() => setHistory(clearHistory('salary'))}
        />
      </Card>

      <Card className="print-area">
        <CardTitle
          icon={BarChart3}
          iconBg="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
          subtitle="Random Forest compensation estimate"
        >
          ML Salary Estimate
        </CardTitle>
        <ErrorBanner error={error} />
        {loading && <ResultSpinner message="Calculating Salary Estimate..." />}
        {!loading && !result && (
          <EmptyState
            icon={BarChart3}
            title="No prediction yet"
            description="Select your industry, job title, and experience on the left to estimate INR & USD packages."
          />
        )}
        {!loading && result && (
          <div className="space-y-4">
            <div className="flex justify-end">
              <ExportPdfButton />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <MetricTile
                label="Estimated Annual (INR)"
                value={result.formatted_salary_inr}
                sub={`USD: ${result.formatted_salary_usd}`}
                tone="primary"
              />
              <MetricTile
                label="Confidence Range"
                value={result.range_inr}
                sub="Model confidence band"
                tone="success"
              />
            </div>
            {chartData && (
              <div className="h-52 rounded-xl border border-slate-200/80 bg-slate-50/60 p-3 dark:border-slate-800 dark:bg-slate-950/50">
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
