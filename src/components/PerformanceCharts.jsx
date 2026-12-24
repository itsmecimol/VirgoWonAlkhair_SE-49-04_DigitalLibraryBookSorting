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
    badgeClass: 'pill-green',
    description: 'Pengujian menggunakan buku dengan kategori yang sama.',
  },
  {
    key: 'Average Case',
    title: 'Average Case',
    badge: 'Acak',
    badgeClass: 'pill-sky',
    description: 'Pengujian menggunakan data buku dengan urutan acak (rata-rata 10 sampel).',
  },
  {
    key: 'Worst Case (Z-A)',
    title: 'Worst Case (Z-A)',
    badge: 'Pivot Buruk',
    badgeClass: 'pill-red',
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

function ScenarioChart({ scenario, results }) {
  const chartData = prepareChartData(results, scenario.key);

  return (
    <section className="performance-chart-card">
      <div className="performance-chart-header">
        <div>
          <h3>{scenario.title}</h3>
          <p>{scenario.description}</p>
        </div>
        <span className={`pill-badge ${scenario.badgeClass}`}>
          {scenario.badge}
        </span>
      </div>

      <div className="performance-chart-container">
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
    <section className="benchmark-table-card">
      <h3>{scenario.title} — Detail Hasil Pengujian</h3>

      <div className="benchmark-table-wrapper">
        <table className="benchmark-table">
          <thead>
            <tr>
              <th rowSpan="2">Ukuran Input</th>
              <th colSpan="3">Selection Sort</th>
              <th colSpan="3">Quick Sort</th>
            </tr>
            <tr>
              <th>Waktu (ms)</th>
              <th>Perbandingan</th>
              <th>Validasi</th>
              <th>Waktu (ms)</th>
              <th>Perbandingan</th>
              <th>Validasi</th>
            </tr>
          </thead>

          <tbody>
            {inputSizes.map((size) => {
              const selection = getResult(size, 'Selection Sort');
              const quick = getResult(size, 'Quick Sort');

              return (
                <tr key={size}>
                  <td><strong>{size.toLocaleString('id-ID')}</strong></td>
                  <td>{selection?.averageTime?.toFixed(4) ?? '-'}</td>
                  <td>{selection?.comparisons?.toLocaleString('id-ID') ?? '-'}</td>
                  <td>
                    <span className={selection?.validation === 'VALID' ? 'pill-badge pill-green' : 'pill-badge pill-red'}>
                      {selection?.validation ?? '-'}
                    </span>
                  </td>
                  <td>{quick?.averageTime?.toFixed(4) ?? '-'}</td>
                  <td>{quick?.comparisons?.toLocaleString('id-ID') ?? '-'}</td>
                  <td>
                    <span className={quick?.validation === 'VALID' ? 'pill-badge pill-green' : 'pill-badge pill-red'}>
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
      <section className="section-card loading-card">
        <div className="loading-top">
          <div className="spinner" aria-hidden="true" />
          <div className="loading-text">
            <h2>Memuat data benchmark...</h2>
            <p>Menyiapkan grafik dan tabel perbandingan algoritma.</p>
          </div>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <div className="error-card">
        <h3>Gagal memuat hasil benchmark</h3>
        <p>{error}</p>
      </div>
    );
  }

  if (results.length === 0) {
    return (
      <section className="section-card">
        <p>Data benchmark tidak ditemukan.</p>
      </section>
    );
  }

  return (
    <div className="performance-charts">
      <div className="charts-grid">
        {scenarios.map((scenario) => (
          <ScenarioChart
            key={scenario.key}
            scenario={scenario}
            results={results}
          />
        ))}
      </div>

      <section className="benchmark-results-section">
        <div className="section-card">
          <div className="section-header" style={{ marginBottom: 0 }}>
            <div>
              <h2>Rangkuman Hasil Benchmark</h2>
              <p>
                Tabel berikut menampilkan waktu eksekusi rata-rata, jumlah
                perbandingan, dan status validasi kedua algoritma.
              </p>
            </div>
            <span className="pill-badge pill-green">Semua Valid</span>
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
