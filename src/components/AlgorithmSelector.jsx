const SIZE_PRESETS = [100, 200, 300, 500, 700, 1000, 2000];

const ALGORITHM_OPTIONS = [
  {
    key: 'selection',
    name: 'Selection Sort',
    mode: 'Iteratif',
    badgeClass: 'pill-red',
    description: 'Mencari elemen terkecil berulang kali · O(n²)',
  },
  {
    key: 'quick',
    name: 'Quick Sort',
    mode: 'Rekursif',
    badgeClass: 'pill-blue',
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
    <section className="section-card">
      <div className="section-header">
        <div>
          <h2>Kontrol Pengurutan</h2>
          <p>
            Pilih algoritma dan atur sendiri jumlah buku yang akan diurutkan
            berdasarkan kolom <strong>Category</strong>.
          </p>
        </div>
        <span className="pill-badge pill-sky">Strategy Pattern</span>
      </div>

      <div className="controls-grid">
        <div className="control-group">
          <span className="control-label">1. Pilih Algoritma</span>
          <div className="algorithm-cards" role="radiogroup" aria-label="Pilih Algoritma">
            {ALGORITHM_OPTIONS.map((option) => {
              const isSelected = algorithm === option.key;
              return (
                <button
                  key={option.key}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  className={`algorithm-option ${isSelected ? 'selected' : ''}`}
                  onClick={() => setAlgorithm(option.key)}
                  disabled={sorting}
                >
                  <div className="algorithm-option-head">
                    <strong>{option.name}</strong>
                    <span className={`pill-badge ${option.badgeClass}`}>
                      {option.mode}
                    </span>
                  </div>
                  <span className="algorithm-desc">{option.description}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="control-group">
          <label className="control-label" htmlFor="inputSize">
            2. Ukuran Input (Jumlah Buku)
          </label>
          <div className="input-size-row">
            <input
              id="inputSize"
              type="number"
              className="number-input"
              min={1}
              max={totalBooks}
              step={1}
              value={inputSize}
              onChange={(event) => setInputSize(event.target.value)}
              disabled={sorting}
              placeholder="Contoh: 500"
            />
            <span className="input-hint">
              Rentang valid: 1 – {totalBooks.toLocaleString('id-ID')} buku
            </span>
          </div>

          <div className="preset-chips" aria-label="Pilihan cepat ukuran input">
            {availablePresets.map((preset) => (
              <button
                key={preset}
                type="button"
                className={`chip-button ${numericSize === preset ? 'active' : ''}`}
                onClick={() => setInputSize(String(preset))}
                disabled={sorting}
              >
                {preset.toLocaleString('id-ID')}
              </button>
            ))}
          </div>

          {sizeError && <p className="inline-error">{sizeError}</p>}

          {showSlowWarning && (
            <p className="inline-warning">
              Selection Sort pada {numericSize.toLocaleString('id-ID')} buku
              dapat memerlukan waktu beberapa detik karena kompleksitas O(n²).
            </p>
          )}
        </div>
      </div>

      <div className="controls-actions">
        <button
          type="button"
          className="btn-primary"
          onClick={onSort}
          disabled={sorting || Boolean(sizeError)}
        >
          {sorting ? (
            <>
              <span className="spinner spinner-sm" aria-hidden="true" />
              Mengurutkan buku...
            </>
          ) : (
            'Urutkan Buku'
          )}
        </button>

        {hasSorted && (
          <button
            type="button"
            className="btn-secondary"
            onClick={onReset}
            disabled={sorting}
          >
            Reset Urutan
          </button>
        )}

        <span className="action-note">
          Waktu diukur hanya pada eksekusi algoritma menggunakan{' '}
          <code>performance.now()</code>.
        </span>
      </div>
    </section>
  );
}

export default AlgorithmSelector;
