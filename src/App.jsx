import { useEffect, useState } from 'react';
import { loadBooks } from './services/bookService';
import { sortBooks } from './services/sortingStrategy';
import AlgorithmSelector from './components/AlgorithmSelector';
import BookTable from './components/BookTable';
import PerformanceCharts from './components/PerformanceCharts';
import './App.css';

function formatMegabytes(bytes) {
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function getInputSizeError(rawValue, totalBooks) {
  if (rawValue === '' || rawValue === null) {
    return 'Masukkan jumlah buku yang ingin diurutkan.';
  }

  const parsed = Number(rawValue);
  if (!Number.isInteger(parsed) || parsed < 1) {
    return 'Ukuran input harus berupa bilangan bulat minimal 1.';
  }

  if (totalBooks > 0 && parsed > totalBooks) {
    return `Ukuran input tidak boleh melebihi total dataset (${totalBooks.toLocaleString('id-ID')} buku).`;
  }

  return '';
}

function App() {
  const [page, setPage] = useState('library');
  const [books, setBooks] = useState([]);
  const [displayBooks, setDisplayBooks] = useState([]);
  const [algorithm, setAlgorithm] = useState('selection');
  const [inputSize, setInputSize] = useState('100');
  const [displayLimit, setDisplayLimit] = useState(10);
  const [limitMode, setLimitMode] = useState('10');

  const [loading, setLoading] = useState(true);
  const [loadingState, setLoadingState] = useState({
    phase: 'downloading',
    percent: 0,
    loadedBytes: 0,
    totalBytes: 0,
  });
  const [sorting, setSorting] = useState(false);
  const [error, setError] = useState('');
  const [sortResult, setSortResult] = useState(null);

  useEffect(() => {
    let active = true;

    async function fetchBooks() {
      try {
        const data = await loadBooks((progress) => {
          if (active) setLoadingState(progress);
        });

        if (!active) return;
        setBooks(data);
        setDisplayBooks(data);
      } catch (err) {
        if (active) setError(err.message || 'Gagal memuat dataset.');
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchBooks();
    return () => {
      active = false;
    };
  }, []);

  const sizeError = loading ? '' : getInputSizeError(inputSize, books.length);

  function handleSort() {
    const validationError = getInputSizeError(inputSize, books.length);
    if (validationError) {
      return;
    }

    const size = Number(inputSize);
    setSorting(true);
    setError('');

    // Memberi kesempatan browser menampilkan indikator loading sebelum sorting sinkron berjalan.
    window.setTimeout(() => {
      try {
        const selectedBooks = books.slice(0, size);
        const result = sortBooks(selectedBooks, algorithm);

        setDisplayBooks(result.sortedBooks);
        setSortResult({ ...result, inputSize: size });
      } catch (err) {
        setError(err.message || 'Gagal mengurutkan buku.');
      } finally {
        setSorting(false);
      }
    }, 20);
  }

  function handleReset() {
    setDisplayBooks(books);
    setSortResult(null);
    setError('');
  }

  const loadingMessage =
    loadingState.phase === 'parsing'
      ? 'Memproses baris CSV menjadi daftar buku...'
      : loadingState.totalBytes > 0
        ? `Mengunduh dataset (${formatMegabytes(loadingState.loadedBytes)} / ${formatMegabytes(loadingState.totalBytes)})...`
        : loadingState.loadedBytes > 0
          ? `Mengunduh dataset (${formatMegabytes(loadingState.loadedBytes)})...`
          : 'Menghubungkan ke dataset books.csv...';

  const activeAlgorithmLabel =
    algorithm === 'selection' ? 'Selection Sort' : 'Quick Sort';
  const activeAlgorithmMode =
    algorithm === 'selection' ? 'Iteratif · O(n²)' : 'Rekursif · 3-Way';

  return (
    <div className="app">
      <header className="app-header">
        <div className="brand-group">
          <div className="brand-icon" aria-hidden="true">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
              <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
              <path d="M8 7h8" />
              <path d="M8 11h6" />
            </svg>
          </div>
          <div>
            <span className="brand-eyebrow">Digital Library · SE-49-04</span>
            <h1>Digital Library Book Sorting</h1>
            <p className="app-subtitle">
              Pengurutan buku berdasarkan kategori dengan perbandingan Selection Sort &amp; Quick Sort.
            </p>
          </div>
        </div>

        <nav className="main-navigation" aria-label="Navigasi Utama">
          <button
            type="button"
            className={page === 'library' ? 'active' : ''}
            onClick={() => setPage('library')}
          >
            Digital Library
          </button>
          <button
            type="button"
            className={page === 'performance' ? 'active' : ''}
            onClick={() => setPage('performance')}
          >
            Performa Benchmark
          </button>
        </nav>
      </header>

      <main className="app-content">
        {page === 'library' && (
          <>
            {loading && (
              <section className="section-card loading-card" aria-live="polite">
                <div className="loading-top">
                  <div className="spinner" aria-hidden="true" />
                  <div className="loading-text">
                    <h2>Memuat Dataset Buku</h2>
                    <p>{loadingMessage}</p>
                  </div>
                </div>

                <div className="progress-track" role="progressbar" aria-valuenow={loadingState.percent ?? undefined} aria-valuemin={0} aria-valuemax={100}>
                  <div
                    className={
                      loadingState.percent === null
                        ? 'progress-bar progress-bar-indeterminate'
                        : 'progress-bar'
                    }
                    style={
                      loadingState.percent === null
                        ? undefined
                        : { width: `${loadingState.percent}%` }
                    }
                  />
                </div>

                <div className="skeleton-list" aria-hidden="true">
                  <div className="skeleton-row" />
                  <div className="skeleton-row" />
                  <div className="skeleton-row" />
                  <div className="skeleton-row" />
                </div>
              </section>
            )}

            {!loading && error && (
              <section className="error-card" role="alert">
                <h3>Terjadi kesalahan</h3>
                <p>{error}</p>
              </section>
            )}

            {!loading && !error && (
              <>
                <section className="stats-grid" aria-label="Ringkasan Dataset">
                  <div className="stat-card">
                    <span className="stat-label">Total Dataset</span>
                    <strong className="stat-value">
                      {books.length.toLocaleString('id-ID')}
                    </strong>
                    <span className="stat-meta">Buku dari Books Dataset</span>
                  </div>

                  <div className="stat-card">
                    <span className="stat-label">Ukuran Input</span>
                    <strong className="stat-value">
                      {sizeError ? '-' : Number(inputSize).toLocaleString('id-ID')}
                    </strong>
                    <span className="stat-meta">Buku dipilih untuk diurutkan</span>
                  </div>

                  <div className="stat-card">
                    <span className="stat-label">Algoritma Aktif</span>
                    <strong className="stat-value stat-value-accent">
                      {activeAlgorithmLabel}
                    </strong>
                    <span className="stat-meta">{activeAlgorithmMode}</span>
                  </div>

                  <div className="stat-card stat-card-highlight">
                    <span className="stat-label">Waktu Eksekusi Terakhir</span>
                    <strong className="stat-value">
                      {sortResult ? `${sortResult.executionTime.toFixed(4)} ms` : 'Belum diuji'}
                    </strong>
                    <span className="stat-meta">
                      {sortResult
                        ? `${sortResult.comparisons.toLocaleString('id-ID')} perbandingan`
                        : 'Klik Urutkan Buku untuk mulai'}
                    </span>
                  </div>
                </section>

                <AlgorithmSelector
                  algorithm={algorithm}
                  setAlgorithm={setAlgorithm}
                  inputSize={inputSize}
                  setInputSize={setInputSize}
                  totalBooks={books.length}
                  onSort={handleSort}
                  onReset={handleReset}
                  hasSorted={Boolean(sortResult)}
                  sorting={sorting}
                  sizeError={sizeError}
                />

                {sortResult && (
                  <section className="section-card result-card" aria-live="polite">
                    <div className="section-header">
                      <div>
                        <h2>Hasil Pengurutan Terakhir</h2>
                        <p>
                          Pengurutan kategori secara ascending (A–Z) selesai tanpa memutasi dataset asli.
                        </p>
                      </div>
                      <span className="pill-badge pill-green">Selesai</span>
                    </div>

                    <div className="result-grid">
                      <div className="result-item">
                        <span>Algoritma</span>
                        <strong className="text-primary">{sortResult.algorithm}</strong>
                      </div>
                      <div className="result-item">
                        <span>Data Diurutkan</span>
                        <strong>{sortResult.inputSize.toLocaleString('id-ID')} buku</strong>
                      </div>
                      <div className="result-item">
                        <span>Waktu Eksekusi</span>
                        <strong>{sortResult.executionTime.toFixed(4)} ms</strong>
                      </div>
                      <div className="result-item">
                        <span>Jumlah Perbandingan</span>
                        <strong>{sortResult.comparisons.toLocaleString('id-ID')}</strong>
                      </div>
                    </div>
                  </section>
                )}

                <BookTable
                  books={displayBooks}
                  displayLimit={displayLimit}
                  setDisplayLimit={setDisplayLimit}
                  limitMode={limitMode}
                  setLimitMode={setLimitMode}
                  isSorted={Boolean(sortResult)}
                />
              </>
            )}
          </>
        )}

        {page === 'performance' && (
          <>
            <section className="section-card">
              <div className="section-header">
                <div>
                  <h2>Performa &amp; Benchmark Algoritma</h2>
                  <p>
                    Visualisasi hasil pengujian empiris Selection Sort dan Quick Sort
                    pada ukuran input 100 hingga 1.000 buku dari dataset asli.
                  </p>
                </div>
                <span className="pill-badge pill-blue">6 Ukuran Input</span>
              </div>

              <div className="performance-intro">
                <div className="intro-highlight">
                  <strong>Best Case</strong>
                  <p>Seluruh buku berasal dari kategori yang sama untuk menguji efisiensi partisi 3-way.</p>
                </div>
                <div className="intro-highlight">
                  <strong>Average Case</strong>
                  <p>Urutan buku diacak dan dirata-ratakan dari 10 sampel berbeda.</p>
                </div>
                <div className="intro-highlight">
                  <strong>Worst Case (Z-A)</strong>
                  <p>Data terurut terbalik untuk memicu pemilihan pivot terburuk pada Quick Sort.</p>
                </div>
              </div>
            </section>

            <PerformanceCharts />
          </>
        )}
      </main>

      <footer className="app-footer">
        <p>Digital Library Book Sorting · Perbandingan Selection Sort (Iteratif) &amp; Quick Sort (Rekursif)</p>
      </footer>
    </div>
  );
}

export default App;
