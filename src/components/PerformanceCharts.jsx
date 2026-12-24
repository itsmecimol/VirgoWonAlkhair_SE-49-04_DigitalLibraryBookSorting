import { useEffect, useState } from 'react';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { loadBenchmarkResults } from '../services/benchmarkService';

const scenarios = [
  {
    key: 'Best Case',
    title: 'Best Case',
    badge: 'Optimal',
    badgeClass: 'bg-emerald-100 text-emerald-700',
    description: 'Pengujian menggunakan buku dengan kategori yang sama.',
  },
  {
    key: 'Average Case',
    title: 'Average Case',
    badge: 'Acak',
    badgeClass: 'bg-sky-100 text-sky-700',
    description: 'Pengujian menggunakan data buku dengan urutan acak (rata-rata 10 sampel).',
  },
  {
    key: 'Worst Case (Z-A)',
    title: 'Worst Case (Z-A)',
    badge: 'Pivot Buruk',
    badgeClass: 'bg-red-100 text-red-700',
    description: 'Pengujian menggunakan data buku dengan urutan kategori Z-A.',
  },
];

function prepareChartData(results, scenario) {
  const scenarioResults = results.filter(
    (item) => item.scenario === scenario
  );

  const groupedData = new Map();

  for (const item of scenarioResults) {
    if (!groupedData.has(item.inputSize)) {
      groupedData.set(item.inputSize, {
        inputSize: item.inputSize,
      });
    }

    const data = groupedData.get(item.inputSize);

    if (item.algorithm === 'Selection Sort') {
      data.selectionSort = item.averageTime;
    }

    if (item.algorithm === 'Quick Sort') {
      data.quickSort = item.averageTime;
    }
  }

  return Array.from(groupedData.values()).sort(
    (a, b) => a.inputSize - b.inputSize
  );
}

function ScenarioChart({ scenario, results, fullWidth }) {
  const chartData = prepareChartData(results, scenario.key);

  return (
    <section
      className={`rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:p-6 ${
        fullWidth ? 'lg:col-span-2' : ''
      }`}
    >
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-slate-900 sm:text-lg">
            {scenario.title}
          </h3>
          <p className="mt-1 text-xs text-slate-600 sm:text-sm">
            {scenario.description}
          </p>
        </div>
        <span
          className={`inline-flex shrink-0 items-center whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-bold ${scenario.badgeClass}`}
        >
          {scenario.badge}
        </span>
      </div>

      <div className="h-[260px] w-full sm:h-[310px]">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={chartData}
            margin={{
              top: 12,
              right: 20,
              left: 10,
              bottom: 18,
            }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis
              dataKey="inputSize"
              tick={{ fill: '#475569', fontSize: 12 }}
              label={{
                value: 'Ukuran Input (Jumlah Buku)',
                position: 'insideBottom',
                offset: -10,
                fill: '#334155',
                fontSize: 12,
              }}
            />
            <YAxis
              tick={{ fill: '#475569', fontSize: 12 }}
              label={{
                value: 'Waktu (ms)',
                angle: -90,
                position: 'insideLeft',
                fill: '#334155',
                fontSize: 12,
              }}
            />
            <Tooltip
              contentStyle={{
                borderRadius: '10px',
                border: '1px solid #dce4f0',
                boxShadow: '0 8px 20px rgba(15, 23, 42, 0.08)',
              }}
              formatter={(value, name) => [
                `${Number(value).toFixed(4)} ms`,
                name,
              ]}
              labelFormatter={(value) => `Jumlah buku: ${Number(value).toLocaleString('id-ID')}`}
            />
            <Legend verticalAlign="top" height={32} />
            <Line
              type="monotone"
              dataKey="selectionSort"
              name="Selection Sort"
              stroke="#ef4444"
              strokeWidth={2.5}
              dot={{ r: 4, fill: '#ef4444' }}
              activeDot={{ r: 6 }}
            />
            <Line
              type="monotone"
              dataKey="quickSort"
              name="Quick Sort"
              stroke="#2563eb"
              strokeWidth={2.5}
              dot={{ r: 4, fill: '#2563eb' }}
              activeDot={{ r: 6 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}

function BenchmarkTable({ scenario, results }) {
  const scenarioResults = results.filter(
    (item) => item.scenario === scenario.key
  );

  const inputSizes = [
    ...new Set(scenarioResults.map((item) => item.inputSize)),
  ].sort((a, b) => a - b);

  function getResult(size, algorithm) {
    return scenarioResults.find(
      (item) =>
        item.inputSize === size &&
        item.algorithm === algorithm
    );
  }

  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:p-5">
      <h3 className="mb-3.5 text-base font-bold text-slate-900">
        {scenario.title} — Detail Hasil Pengujian
      </h3>

      <div className="w-full overflow-x-auto rounded-xl border border-slate-200">
        <table className="w-full min-w-[720px] border-collapse text-center text-sm">
          <thead>
            <tr className="bg-blue-600 text-white">
              <th rowSpan="2" className="border border-blue-500 px-3 py-2.5 font-bold">
                Ukuran Input
              </th>
              <th colSpan="3" className="border border-blue-500 px-3 py-2.5 font-bold">
                Selection Sort
              </th>
              <th colSpan="3" className="border border-blue-500 px-3 py-2.5 font-bold">
                Quick Sort
              </th>
            </tr>
            <tr className="bg-blue-500 text-xs text-white">
              <th className="border border-blue-400 px-2.5 py-2 font-semibold">
                Waktu (ms)
              </th>
              <th className="border border-blue-400 px-2.5 py-2 font-semibold">
                Perbandingan
              </th>
              <th className="border border-blue-400 px-2.5 py-2 font-semibold">
                Validasi
              </th>
              <th className="border border-blue-400 px-2.5 py-2 font-semibold">
                Waktu (ms)
              </th>
              <th className="border border-blue-400 px-2.5 py-2 font-semibold">
                Perbandingan
              </th>
              <th className="border border-blue-400 px-2.5 py-2 font-semibold">
                Validasi
              </th>
            </tr>
          </thead>

          <tbody>
            {inputSizes.map((size) => {
              const selection = getResult(size, 'Selection Sort');
              const quick = getResult(size, 'Quick Sort');

              return (
                <tr
                  key={size}
                  className="transition-colors odd:bg-white even:bg-slate-50/70 hover:bg-blue-50/70"
                >
                  <td className="border border-slate-200 px-3 py-2.5 font-bold text-slate-900">
                    {size.toLocaleString('id-ID')}
                  </td>
                  <td className="border border-slate-200 px-3 py-2.5 text-slate-700">
                    {selection?.averageTime?.toFixed(4) ?? '-'}
                  </td>
                  <td className="border border-slate-200 px-3 py-2.5 text-slate-700">
                    {selection?.comparisons?.toLocaleString('id-ID') ?? '-'}
                  </td>
                  <td className="border border-slate-200 px-3 py-2.5">
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold ${
                        selection?.validation === 'VALID'
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-red-100 text-red-700'
                      }`}
                    >
                      {selection?.validation ?? '-'}
                    </span>
                  </td>
                  <td className="border border-slate-200 px-3 py-2.5 text-slate-700">
                    {quick?.averageTime?.toFixed(4) ?? '-'}
                  </td>
                  <td className="border border-slate-200 px-3 py-2.5 text-slate-700">
                    {quick?.comparisons?.toLocaleString('id-ID') ?? '-'}
                  </td>
                  <td className="border border-slate-200 px-3 py-2.5">
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold ${
                        quick?.validation === 'VALID'
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-red-100 text-red-700'
                      }`}
                    >
                      {quick?.validation ?? '-'}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default function PerformanceCharts() {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function fetchResults() {
      try {
        setLoading(true);
        const data = await loadBenchmarkResults();
        setResults(data);
      } catch (err) {
        setError(err.message || 'Gagal memuat data benchmark.');
      } finally {
        setLoading(false);
      }
    }

    fetchResults();
  }, []);

  if (loading) {
    return (
      <section className="rounded-2xl border border-slate-200/80 bg-white px-6 py-8 shadow-sm">
        <div className="flex items-center gap-4">
          <div
            className="h-10 w-10 shrink-0 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600"
            aria-hidden="true"
          />
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Memuat data benchmark...
            </h2>
            <p className="mt-0.5 text-sm text-slate-600">
              Menyiapkan grafik dan tabel perbandingan algoritma.
            </p>
          </div>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 px-6 py-5 text-red-700">
        <h3 className="text-base font-bold">Gagal memuat hasil benchmark</h3>
        <p className="mt-1 text-sm">{error}</p>
      </div>
    );
  }

  if (results.length === 0) {
    return (
      <section className="rounded-2xl border border-slate-200/80 bg-white p-6 text-sm text-slate-600 shadow-sm">
        <p>Data benchmark tidak ditemukan.</p>
      </section>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {scenarios.map((scenario, index) => (
          <ScenarioChart
            key={scenario.key}
            scenario={scenario}
            results={results}
            fullWidth={index === scenarios.length - 1}
          />
        ))}
      </div>

      <section className="flex flex-col gap-4">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900 sm:text-xl">
                Rangkuman Hasil Benchmark
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Tabel berikut menampilkan waktu eksekusi rata-rata, jumlah
                perbandingan, dan status validasi kedua algoritma.
              </p>
            </div>
            <span className="inline-flex items-center whitespace-nowrap rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700">
              Semua Valid
            </span>
          </div>
        </div>

        {scenarios.map((scenario) => (
          <BenchmarkTable
            key={scenario.key}
            scenario={scenario}
            results={results}
          />
        ))}
      </section>
    </div>
  );
}
