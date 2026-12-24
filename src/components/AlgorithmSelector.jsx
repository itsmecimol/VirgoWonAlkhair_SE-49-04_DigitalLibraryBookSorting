const SIZE_PRESETS = [100, 200, 300, 500, 700, 1000, 2000];

const ALGORITHM_OPTIONS = [
  {
    key: 'selection',
    name: 'Selection Sort',
    mode: 'Iteratif',
    badgeClass: 'bg-red-100 text-red-700',
    description: 'Mencari elemen terkecil berulang kali · O(n²)',
  },
  {
    key: 'quick',
    name: 'Quick Sort',
    mode: 'Rekursif',
    badgeClass: 'bg-blue-100 text-blue-700',
    description: '3-way partitioning (pivot akhir) · O(n log n) rata-rata',
  },
];

function AlgorithmSelector({
  algorithm,
  setAlgorithm,
  inputSize,
  setInputSize,
  totalBooks,
  onSort,
  onReset,
  hasSorted,
  sorting,
  sizeError,
}) {
  const numericSize = Number(inputSize);
  const availablePresets = SIZE_PRESETS.filter((size) => size <= totalBooks);
  const showSlowWarning =
    algorithm === 'selection' &&
    Number.isInteger(numericSize) &&
    numericSize >= 2000 &&
    numericSize <= totalBooks;

  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:p-6">
      <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900 sm:text-xl">
            Kontrol Pengurutan
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Pilih algoritma dan atur sendiri jumlah buku yang akan diurutkan
            berdasarkan kolom <strong className="text-slate-800">Category</strong>.
          </p>
        </div>
        <span className="inline-flex items-center whitespace-nowrap rounded-full bg-sky-100 px-3 py-1 text-xs font-bold text-sky-700">
          Strategy Pattern
        </span>
      </div>

      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[1.15fr_1fr]">
        <div className="flex flex-col gap-2.5">
          <span className="text-sm font-bold text-slate-900">
            1. Pilih Algoritma
          </span>
          <div
            className="grid grid-cols-1 gap-3 sm:grid-cols-2"
            role="radiogroup"
            aria-label="Pilih Algoritma"
          >
            {ALGORITHM_OPTIONS.map((option) => {
              const isSelected = algorithm === option.key;
              return (
                <button
                  key={option.key}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => setAlgorithm(option.key)}
                  disabled={sorting}
                  className={`flex flex-col items-start gap-1.5 rounded-xl border-[1.5px] px-4 py-3.5 text-left transition-all focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-blue-500/30 disabled:cursor-not-allowed disabled:opacity-60 ${
                    isSelected
                      ? 'border-blue-600 bg-blue-50 shadow-sm shadow-blue-600/15'
                      : 'border-slate-200 bg-slate-50/60 hover:border-blue-300 hover:bg-blue-50/50'
                  }`}
                >
                  <div className="flex w-full items-center justify-between gap-2">
                    <strong className="text-sm font-bold text-slate-900 sm:text-base">
                      {option.name}
                    </strong>
                    <span
                      className={`inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-0.5 text-[11px] font-bold ${option.badgeClass}`}
                    >
                      {option.mode}
                    </span>
                  </div>
                  <span className="text-xs leading-relaxed text-slate-600">
                    {option.description}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col gap-2.5">
          <label
            className="text-sm font-bold text-slate-900"
            htmlFor="inputSize"
          >
            2. Ukuran Input (Jumlah Buku)
          </label>
          <div className="flex flex-wrap items-center gap-2.5">
            <input
              id="inputSize"
              type="number"
              min={1}
              max={totalBooks}
              step={1}
              value={inputSize}
              onChange={(event) => setInputSize(event.target.value)}
              disabled={sorting}
              placeholder="Contoh: 500"
              className="w-36 rounded-lg border-[1.5px] border-slate-300 bg-white px-3 py-2.5 text-sm font-semibold text-slate-900 transition focus:border-blue-600 focus:outline-none focus:ring-3 focus:ring-blue-500/20 disabled:opacity-60"
            />
            <span className="text-xs text-slate-500">
              Rentang valid: 1 – {totalBooks.toLocaleString('id-ID')} buku
            </span>
          </div>

          <div
            className="flex flex-wrap gap-2"
            aria-label="Pilihan cepat ukuran input"
          >
            {availablePresets.map((preset) => {
              const active = numericSize === preset;
              return (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setInputSize(String(preset))}
                  disabled={sorting}
                  className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-blue-500/25 disabled:cursor-not-allowed disabled:opacity-60 ${
                    active
                      ? 'border-blue-600 bg-blue-600 text-white'
                      : 'border-slate-200 bg-slate-100 text-slate-600 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-600'
                  }`}
                >
                  {preset.toLocaleString('id-ID')}
                </button>
              );
            })}
          </div>

          {sizeError && (
            <p className="text-xs font-semibold text-red-600">{sizeError}</p>
          )}

          {showSlowWarning && (
            <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
              Selection Sort pada {numericSize.toLocaleString('id-ID')} buku
              dapat memerlukan waktu beberapa detik karena kompleksitas O(n²).
            </p>
          )}
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-slate-200 pt-4">
        <button
          type="button"
          onClick={onSort}
          disabled={sorting || Boolean(sizeError)}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-br from-blue-600 to-blue-500 px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-blue-600/20 transition hover:-translate-y-0.5 hover:shadow-lg hover:shadow-blue-600/25 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-blue-500/35 disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {sorting ? (
            <>
              <span
                className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white"
                aria-hidden="true"
              />
              Mengurutkan buku...
            </>
          ) : (
            'Urutkan Buku'
          )}
        </button>

        {hasSorted && (
          <button
            type="button"
            onClick={onReset}
            disabled={sorting}
            className="rounded-xl border-[1.5px] border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-blue-600 hover:bg-blue-50 hover:text-blue-600 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-blue-500/25 disabled:cursor-not-allowed disabled:opacity-55"
          >
            Reset Urutan
          </button>
        )}

        <span className="text-xs text-slate-500 lg:ml-auto">
          Waktu diukur hanya pada eksekusi algoritma menggunakan{' '}
          <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] text-slate-700">
            performance.now()
          </code>
          .
        </span>
      </div>
    </section>
  );
}

export default AlgorithmSelector;
