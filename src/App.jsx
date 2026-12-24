import { useEffect, useState } from 'react';
import { loadBooks } from './services/bookService';
import { sortBooks } from './services/sortingStrategy';
import AlgorithmSelector from './components/AlgorithmSelector';
import BookTable from './components/BookTable';
import PerformanceCharts from './components/PerformanceCharts';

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
    <div className="mx-auto w-full max-w-[1240px] px-3 pb-12 pt-4 sm:px-5 sm:pb-14 sm:pt-7">
      <header className="mb-6 flex flex-wrap items-center justify-between gap-5 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:px-6 sm:py-5">
        <div className="flex items-center gap-4">
          <div
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-sky-500 text-white shadow-lg shadow-blue-600/25"
            aria-hidden="true"
          >
            <svg
              width="25"
              height="25"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
              <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
              <path d="M8 7h8" />
              <path d="M8 11h6" />
            </svg>
          </div>
          <div>
            <span className="mb-0.5 inline-block text-xs font-bold uppercase tracking-wider text-blue-600">
              Digital Library · SE-49-04
            </span>
            <h1 className="text-xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              Digital Library Book Sorting
            </h1>
            <p className="mt-0.5 text-sm text-slate-600">
              Pengurutan buku berdasarkan kategori dengan perbandingan Selection Sort &amp; Quick Sort.
            </p>
          </div>
        </div>

        <nav
          className="flex w-full gap-1.5 rounded-xl border border-slate-200 bg-slate-100 p-1.5 sm:w-auto"
          aria-label="Navigasi Utama"
        >
          <button
            type="button"
            onClick={() => setPage('library')}
            className={`flex-1 whitespace-nowrap rounded-lg px-4 py-2.5 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-blue-500/25 sm:flex-none ${
              page === 'library'
                ? 'bg-blue-600 text-white shadow-sm shadow-blue-600/25'
                : 'text-slate-600 hover:bg-white/70 hover:text-blue-600'
            }`}
          >
            Digital Library
          </button>
          <button
            type="button"
            onClick={() => setPage('performance')}
            className={`flex-1 whitespace-nowrap rounded-lg px-4 py-2.5 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-blue-500/25 sm:flex-none ${
              page === 'performance'
                ? 'bg-blue-600 text-white shadow-sm shadow-blue-600/25'
                : 'text-slate-600 hover:bg-white/70 hover:text-blue-600'
            }`}
          >
            Performa Benchmark
          </button>
        </nav>
      </header>

      <main className="flex flex-col gap-5">
        {page === 'library' && (
          <>
            {loading && (
              <section
                className="flex flex-col gap-5 rounded-2xl border border-slate-200/80 bg-white px-6 py-9 shadow-sm"
                aria-live="polite"
              >
                <div className="flex items-center gap-4">
                  <div
                    className="h-10 w-10 shrink-0 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600"
                    aria-hidden="true"
                  />
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">
                      Memuat Dataset Buku
                    </h2>
                    <p className="mt-1 text-sm text-slate-600">
                      {loadingMessage}
                    </p>
                  </div>
                </div>

                <div
                  className="h-2.5 w-full overflow-hidden rounded-full bg-blue-100"
                  role="progressbar"
                  aria-valuenow={loadingState.percent ?? undefined}
                  aria-valuemin={0}
                  aria-valuemax={100}
                >
                  <div
                    className={
                      loadingState.percent === null
                        ? 'h-full w-2/5 animate-indeterminate rounded-full bg-gradient-to-r from-blue-600 to-sky-500'
                        : 'h-full rounded-full bg-gradient-to-r from-blue-600 to-sky-500 transition-[width] duration-200'
                    }
                    style={
                      loadingState.percent === null
                        ? undefined
                        : { width: `${loadingState.percent}%` }
                    }
                  />
                </div>

                <div className="mt-1 flex flex-col gap-2.5" aria-hidden="true">
                  <div className="h-4 w-full animate-shimmer rounded-lg bg-[linear-gradient(90deg,#eff4fb_25%,#e2ebf7_50%,#eff4fb_75%)] bg-[length:200%_100%]" />
                  <div className="h-4 w-11/12 animate-shimmer rounded-lg bg-[linear-gradient(90deg,#eff4fb_25%,#e2ebf7_50%,#eff4fb_75%)] bg-[length:200%_100%]" />
                  <div className="h-4 w-5/6 animate-shimmer rounded-lg bg-[linear-gradient(90deg,#eff4fb_25%,#e2ebf7_50%,#eff4fb_75%)] bg-[length:200%_100%]" />
                  <div className="h-4 w-[96%] animate-shimmer rounded-lg bg-[linear-gradient(90deg,#eff4fb_25%,#e2ebf7_50%,#eff4fb_75%)] bg-[length:200%_100%]" />
                </div>
              </section>
            )}

            {!loading && error && (
              <section
                className="rounded-xl border border-red-200 bg-red-50 px-6 py-5 text-red-700"
                role="alert"
              >
                <h3 className="text-base font-bold">Terjadi kesalahan</h3>
                <p className="mt-1 text-sm">{error}</p>
              </section>
            )}

            {!loading && !error && (
              <>
                <section
                  className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
                  aria-label="Ringkasan Dataset"
                >
                  <div className="flex flex-col gap-1.5 rounded-xl border border-slate-200/80 bg-white px-5 py-4 shadow-sm">
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Total Dataset
                    </span>
                    <strong className="text-2xl font-extrabold tracking-tight text-slate-900">
                      {books.length.toLocaleString('id-ID')}
                    </strong>
                    <span className="text-xs text-slate-600">
                      Buku dari Books Dataset
                    </span>
                  </div>

                  <div className="flex flex-col gap-1.5 rounded-xl border border-slate-200/80 bg-white px-5 py-4 shadow-sm">
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Ukuran Input
                    </span>
                    <strong className="text-2xl font-extrabold tracking-tight text-slate-900">
                      {sizeError ? '-' : Number(inputSize).toLocaleString('id-ID')}
                    </strong>
                    <span className="text-xs text-slate-600">
                      Buku dipilih untuk diurutkan
                    </span>
                  </div>

                  <div className="flex flex-col gap-1.5 rounded-xl border border-slate-200/80 bg-white px-5 py-4 shadow-sm">
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Algoritma Aktif
                    </span>
                    <strong className="text-2xl font-extrabold tracking-tight text-blue-600">
                      {activeAlgorithmLabel}
                    </strong>
                    <span className="text-xs text-slate-600">
                      {activeAlgorithmMode}
                    </span>
                  </div>

                  <div className="flex flex-col gap-1.5 rounded-xl border border-blue-200 bg-gradient-to-b from-white to-blue-50/70 px-5 py-4 shadow-sm">
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Waktu Eksekusi Terakhir
                    </span>
                    <strong className="text-2xl font-extrabold tracking-tight text-slate-900">
                      {sortResult ? `${sortResult.executionTime.toFixed(4)} ms` : 'Belum diuji'}
                    </strong>
                    <span className="text-xs text-slate-600">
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
                  <section
                    className="rounded-2xl border border-sky-200 bg-gradient-to-br from-white to-sky-50/80 p-4 shadow-sm sm:p-6"
                    aria-live="polite"
                  >
                    <div className="mb-4 flex flex-wrap items-start justify-between gap-4">
                      <div>
                        <h2 className="text-lg font-bold text-slate-900 sm:text-xl">
                          Hasil Pengurutan Terakhir
                        </h2>
                        <p className="mt-1 text-sm text-slate-600">
                          Pengurutan kategori secara ascending (A–Z) selesai tanpa memutasi dataset asli.
                        </p>
                      </div>
                      <span className="inline-flex items-center whitespace-nowrap rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700">
                        Selesai
                      </span>
                    </div>

                    <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
                      <div className="rounded-xl border border-blue-100 bg-white px-4 py-3.5">
                        <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500">
                          Algoritma
                        </span>
                        <strong className="text-lg font-extrabold text-blue-600">
                          {sortResult.algorithm}
                        </strong>
                      </div>
                      <div className="rounded-xl border border-blue-100 bg-white px-4 py-3.5">
                        <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500">
                          Data Diurutkan
                        </span>
                        <strong className="text-lg font-extrabold text-slate-900">
                          {sortResult.inputSize.toLocaleString('id-ID')} buku
                        </strong>
                      </div>
                      <div className="rounded-xl border border-blue-100 bg-white px-4 py-3.5">
                        <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500">
                          Waktu Eksekusi
                        </span>
                        <strong className="text-lg font-extrabold text-slate-900">
                          {sortResult.executionTime.toFixed(4)} ms
                        </strong>
                      </div>
                      <div className="rounded-xl border border-blue-100 bg-white px-4 py-3.5">
                        <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500">
                          Jumlah Perbandingan
                        </span>
                        <strong className="text-lg font-extrabold text-slate-900">
                          {sortResult.comparisons.toLocaleString('id-ID')}
                        </strong>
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
            <section className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:p-6">
              <div className="mb-4 flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h2 className="text-lg font-bold text-slate-900 sm:text-xl">
                    Performa &amp; Benchmark Algoritma
                  </h2>
                  <p className="mt-1 text-sm text-slate-600">
                    Visualisasi hasil pengujian empiris Selection Sort dan Quick Sort
                    pada ukuran input 100 hingga 1.000 buku dari dataset asli.
                  </p>
                </div>
                <span className="inline-flex items-center whitespace-nowrap rounded-full bg-blue-100 px-3 py-1 text-xs font-bold text-blue-700">
                  6 Ukuran Input
                </span>
              </div>

              <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-3">
                <div className="rounded-xl border border-slate-200 bg-slate-50/80 px-4 py-3.5">
                  <strong className="mb-1 block text-sm font-bold text-slate-900">
                    Best Case
                  </strong>
                  <p className="text-xs leading-relaxed text-slate-600">
                    Seluruh buku berasal dari kategori yang sama untuk menguji efisiensi partisi 3-way.
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50/80 px-4 py-3.5">
                  <strong className="mb-1 block text-sm font-bold text-slate-900">
                    Average Case
                  </strong>
                  <p className="text-xs leading-relaxed text-slate-600">
                    Urutan buku diacak dan dirata-ratakan dari 10 sampel berbeda.
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50/80 px-4 py-3.5">
                  <strong className="mb-1 block text-sm font-bold text-slate-900">
                    Worst Case (Z-A)
                  </strong>
                  <p className="text-xs leading-relaxed text-slate-600">
                    Data terurut terbalik untuk memicu pemilihan pivot terburuk pada Quick Sort.
                  </p>
                </div>
              </div>
            </section>

            <PerformanceCharts />
          </>
        )}
      </main>

      <footer className="mt-8 text-center text-xs text-slate-500 sm:text-sm">
        <p>
          Digital Library Book Sorting · Perbandingan Selection Sort (Iteratif) &amp; Quick Sort (Rekursif)
        </p>
      </footer>
    </div>
  );
}

export default App;
