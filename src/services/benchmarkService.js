import Papa from 'papaparse';

export async function loadBenchmarkResults() {
  const response = await fetch('/data/benchmark-results.csv');

  if (!response.ok) {
    throw new Error(`Gagal memuat hasil benchmark: ${response.status}`);
  }

  const csvText = await response.text();
  const result = Papa.parse(csvText, {
    header: true,
    skipEmptyLines: true,
    dynamicTyping: true,
  });

  if (result.errors.length > 0) {
    console.warn('Peringatan saat membaca hasil benchmark:', result.errors);
  }

  return result.data.map((row) => ({
    inputSize: Number(row.inputSize),
    scenario: row.scenario,
    algorithm: row.algorithm,
    averageTime: Number(row.averageTime),
    comparisons: Number(row.comparisons),
    validation: row.validation,
  }));
}
