import { readFile, mkdir, writeFile } from 'node:fs/promises';
import process from 'node:process';
import { performance } from 'node:perf_hooks';
import { join } from 'node:path';
import Papa from 'papaparse';

import { selectionSort } from '../algorithms/selectionSort.js';
import { quickSort } from '../algorithms/quickSort.js';
import {
  createBestCase,
  createAverageCase,
  createDescendingCase,
} from './testCases.js';
import { validateSortedBooks } from './validateSort.js';

const DATASET_PATH = 'public/data/books.csv';
const OUTPUT_DIR = 'public/data';
const OUTPUT_FILE = join(OUTPUT_DIR, 'benchmark-results.csv');

// Ukuran input yang akan diuji (minimal 6 ukuran, n = 100 s.d. 1000).
const INPUT_SIZES = [100, 200, 300, 500, 700, 1000];
const REPEAT = 3;
const RANDOM_SAMPLES = 10;

const algorithms = {
  'Selection Sort': selectionSort,
  'Quick Sort': quickSort,
};

async function loadBooksForBenchmark() {
  const csvText = await readFile(DATASET_PATH, 'utf-8');
  const result = Papa.parse(csvText, {
    header: true,
    skipEmptyLines: true,
    transformHeader: (header) => header.replace(/^[`"\\]+|[`"\\]+$/g, '').trim(),
  });

  if (result.errors.length > 0) {
    console.warn('Peringatan saat membaca CSV:', result.errors);
  }

  return result.data;
}

function measureExecution(sortFunction, books) {
  const startTime = performance.now();
  const result = sortFunction(books);
  const endTime = performance.now();

  // Validasi dilakukan setelah pengukuran waktu selesai.
  const validation = validateSortedBooks(books, result.sortedBooks);

  if (!validation.valid) {
    throw new Error(`Validasi gagal: ${validation.message}`);
  }

  return {
    executionTime: endTime - startTime,
    comparisons: result.comparisons,
    isValid: validation.valid,
  };
}

function calculateAverage(values) {
  return values.reduce((total, value) => total + value, 0) / values.length;
}

function measureAlgorithm(sortFunction, books) {
  const measurements = [];

  for (let run = 0; run < REPEAT; run++) {
    measurements.push(measureExecution(sortFunction, books));
  }

  return {
    averageTime: calculateAverage(measurements.map((item) => item.executionTime)),
    comparisons: measurements[0].comparisons,
    validation: measurements.every((item) => item.isValid) ? 'VALID' : 'INVALID',
  };
}

async function saveBenchmarkResults(results) {
  await mkdir(OUTPUT_DIR, { recursive: true });

  const csvContent = Papa.unparse(
    results.map((result) => ({
      inputSize: result.inputSize,
      scenario: result.scenario,
      algorithm: result.algorithm,
      averageTime: result.averageTime.toFixed(4),
      comparisons: result.comparisons.toFixed(2),
      validation: result.validation,
    }))
  );

  await writeFile(OUTPUT_FILE, csvContent, 'utf-8');
  console.log(`\nHasil benchmark berhasil disimpan di: ${OUTPUT_FILE}`);
}

function runScenarioBenchmark(scenarioBooks, size, scenarioName, results) {
  for (const [algorithmName, sortFunction] of Object.entries(algorithms)) {
    const measurement = measureAlgorithm(sortFunction, scenarioBooks);
    const benchmarkResult = {
      inputSize: size,
      scenario: scenarioName,
      algorithm: algorithmName,
      ...measurement,
    };

    results.push(benchmarkResult);
    console.log({
      inputSize: size,
      scenario: scenarioName,
      algorithm: algorithmName,
      averageTime: `${measurement.averageTime.toFixed(4)} ms`,
      comparisons: measurement.comparisons,
      validation: measurement.validation,
    });
  }
}

async function runBenchmark() {
  console.log('Memuat dataset buku...');
  const allBooks = await loadBooksForBenchmark();
  console.log(`Total dataset: ${allBooks.length} buku`);

  const results = [];

  for (const size of INPUT_SIZES) {
    console.log(`\n===== INPUT SIZE: ${size} BUKU =====`);

    console.log('\n--- Best Case ---');
    const bestCaseBooks = createBestCase(allBooks, size);
    runScenarioBenchmark(bestCaseBooks, size, 'Best Case', results);

    console.log('\n--- Average Case ---');
    const averageSamples = [];
    const baseSlice = allBooks.slice(0, size);

    for (let sample = 0; sample < RANDOM_SAMPLES; sample++) {
      const randomBooks = createAverageCase(baseSlice);

      for (const [algorithmName, sortFunction] of Object.entries(algorithms)) {
        averageSamples.push({
          algorithm: algorithmName,
          ...measureAlgorithm(sortFunction, randomBooks),
        });
      }
    }

    for (const algorithmName of Object.keys(algorithms)) {
      const algorithmSamples = averageSamples.filter(
        (item) => item.algorithm === algorithmName
      );
      const averageTime = calculateAverage(
        algorithmSamples.map((item) => item.averageTime)
      );
      const averageComparisons = calculateAverage(
        algorithmSamples.map((item) => item.comparisons)
      );
      const validation = algorithmSamples.every(
        (item) => item.validation === 'VALID'
      )
        ? 'VALID'
        : 'INVALID';

      results.push({
        inputSize: size,
        scenario: 'Average Case',
        algorithm: algorithmName,
        averageTime,
        comparisons: averageComparisons,
        validation,
      });

      console.log({
        inputSize: size,
        scenario: 'Average Case',
        algorithm: algorithmName,
        randomSamples: RANDOM_SAMPLES,
        averageTime: `${averageTime.toFixed(4)} ms`,
        averageComparisons: averageComparisons.toFixed(2),
        validation,
      });
    }

    console.log('\n--- Worst Case (Z-A) ---');
    const worstCaseBooks = createDescendingCase(baseSlice);
    runScenarioBenchmark(worstCaseBooks, size, 'Worst Case (Z-A)', results);
  }

  console.log('\n================================');
  console.log('BENCHMARK SELESAI!');
  console.log(`Total hasil pengujian: ${results.length}`);
  console.log('================================');

  await saveBenchmarkResults(results);
}

runBenchmark().catch((error) => {
  console.error('Benchmark gagal:', error);
  process.exitCode = 1;
});
