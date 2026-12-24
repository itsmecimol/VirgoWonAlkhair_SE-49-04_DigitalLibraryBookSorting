const LIMIT_OPTIONS = [10, 25, 50, 100, 200];

function BookTable({
  books,
  displayLimit,
  setDisplayLimit,
  limitMode,
  setLimitMode,
  isSorted,
}) {
  const safeLimit = Math.min(Math.max(1, Number(displayLimit) || 10), books.length || 1);
  const displayedBooks = books.slice(0, safeLimit);

  function handlePresetChange(event) {
    const value = event.target.value;
    setLimitMode(value);
    if (value !== 'custom') {
      setDisplayLimit(Number(value));
    }
  }

  function handleCustomLimitChange(event) {
    const raw = event.target.value;
    if (raw === '') {
      setDisplayLimit('');
      return;
    }
    const parsed = Math.floor(Number(raw));
    if (Number.isFinite(parsed)) {
      setDisplayLimit(Math.max(1, Math.min(parsed, books.length || 1)));
    }
  }

  return (
    <section className="section-card">
      <div className="table-toolbar">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <h2>Daftar Buku</h2>
            {isSorted ? (
              <span className="pill-badge pill-green">Sudah Diurutkan (A–Z)</span>
            ) : (
              <span className="pill-badge pill-sky">Urutan Asli Dataset</span>
            )}
          </div>
          <p className="app-subtitle">
            Menampilkan kolom pendukung: Title, Authors, Category, dan Publisher.
          </p>
        </div>

        <div className="display-limit-controls">
          <label htmlFor="displayLimitSelect">Tampilkan:</label>
          <select
            id="displayLimitSelect"
            className="limit-select"
            value={limitMode}
            onChange={handlePresetChange}
          >
            {LIMIT_OPTIONS.map((option) => (
              <option key={option} value={String(option)}>
                {option} buku
              </option>
            ))}
            <option value="custom">Kustom...</option>
          </select>

          {limitMode === 'custom' && (
            <input
              type="number"
              className="limit-custom-input"
              aria-label="Jumlah baris kustom"
              min={1}
              max={books.length}
              value={displayLimit}
              onChange={handleCustomLimitChange}
            />
          )}
        </div>
      </div>

      <div className="table-container">
        <table className="book-table">
          <thead>
            <tr>
              <th>No.</th>
              <th>Title</th>
              <th>Authors</th>
              <th>Category</th>
              <th>Publisher</th>
            </tr>
          </thead>

          <tbody>
            {displayedBooks.map((book, index) => (
              <tr key={`${book.Title}-${index}`}>
                <td>{index + 1}</td>
                <td className="book-title-cell">{book.Title || '-'}</td>
                <td>{book.Authors || '-'}</td>
                <td>
                  <span className="category-badge">{book.Category || '-'}</span>
                </td>
                <td>{book.Publisher || '-'}</td>
              </tr>
            ))}

            {displayedBooks.length === 0 && (
              <tr>
                <td colSpan="5" className="empty-row">
                  Tidak ada data buku.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="table-footer">
        <span>
          Menampilkan <strong>{displayedBooks.length.toLocaleString('id-ID')}</strong>{' '}
          dari <strong>{books.length.toLocaleString('id-ID')}</strong> buku aktif.
        </span>
        {books.length > displayedBooks.length && (
          <span>Ubah pilihan &ldquo;Tampilkan&rdquo; di kanan atas untuk melihat lebih banyak.</span>
        )}
      </div>
    </section>
  );
}

export default BookTable;
