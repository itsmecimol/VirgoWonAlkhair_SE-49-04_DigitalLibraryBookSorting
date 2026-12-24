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
    <section className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3.5">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="text-lg font-bold text-slate-900 sm:text-xl">
              Daftar Buku
            </h2>
            {isSorted ? (
              <span className="inline-flex items-center whitespace-nowrap rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
                Sudah Diurutkan (A–Z)
              </span>
            ) : (
              <span className="inline-flex items-center whitespace-nowrap rounded-full bg-sky-100 px-2.5 py-0.5 text-xs font-bold text-sky-700">
                Urutan Asli Dataset
              </span>
            )}
          </div>
          <p className="mt-1 text-sm text-slate-600">
            Menampilkan kolom pendukung: Title, Authors, Category, dan Publisher.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <label
            htmlFor="displayLimitSelect"
            className="text-sm font-semibold text-slate-600"
          >
            Tampilkan:
          </label>
          <select
            id="displayLimitSelect"
            value={limitMode}
            onChange={handlePresetChange}
            className="cursor-pointer rounded-lg border-[1.5px] border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900 transition focus:border-blue-600 focus:outline-none focus:ring-3 focus:ring-blue-500/20"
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
              aria-label="Jumlah baris kustom"
              min={1}
              max={books.length}
              value={displayLimit}
              onChange={handleCustomLimitChange}
              className="w-24 rounded-lg border-[1.5px] border-slate-300 bg-white px-2.5 py-2 text-sm font-semibold text-slate-900 transition focus:border-blue-600 focus:outline-none focus:ring-3 focus:ring-blue-500/20"
            />
          )}
        </div>
      </div>

      <div className="w-full overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="w-full min-w-[760px] border-collapse">
          <thead>
            <tr className="bg-slate-100/90 text-left text-xs font-bold uppercase tracking-wider text-slate-800">
              <th className="w-14 border-b border-slate-200 px-3.5 py-3 text-center whitespace-nowrap">
                No.
              </th>
              <th className="border-b border-slate-200 px-3.5 py-3 whitespace-nowrap">
                Title
              </th>
              <th className="border-b border-slate-200 px-3.5 py-3 whitespace-nowrap">
                Authors
              </th>
              <th className="border-b border-slate-200 px-3.5 py-3 whitespace-nowrap">
                Category
              </th>
              <th className="border-b border-slate-200 px-3.5 py-3 whitespace-nowrap">
                Publisher
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-200 text-sm">
            {displayedBooks.map((book, index) => (
              <tr
                key={`${book.Title}-${index}`}
                className="transition-colors odd:bg-white even:bg-slate-50/70 hover:bg-blue-50/70"
              >
                <td className="px-3.5 py-3 text-center align-top text-slate-500">
                  {index + 1}
                </td>
                <td className="max-w-xs px-3.5 py-3 align-top font-semibold text-slate-900">
                  {book.Title || '-'}
                </td>
                <td className="px-3.5 py-3 align-top text-slate-700">
                  {book.Authors || '-'}
                </td>
                <td className="px-3.5 py-3 align-top">
                  <span className="inline-block rounded-full bg-sky-100 px-2.5 py-1 text-xs font-semibold leading-snug text-sky-700">
                    {book.Category || '-'}
                  </span>
                </td>
                <td className="px-3.5 py-3 align-top text-slate-700">
                  {book.Publisher || '-'}
                </td>
              </tr>
            ))}

            {displayedBooks.length === 0 && (
              <tr>
                <td
                  colSpan="5"
                  className="px-4 py-8 text-center text-sm text-slate-500"
                >
                  Tidak ada data buku.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600 sm:text-sm">
        <span>
          Menampilkan{' '}
          <strong className="text-slate-900">
            {displayedBooks.length.toLocaleString('id-ID')}
          </strong>{' '}
          dari{' '}
          <strong className="text-slate-900">
            {books.length.toLocaleString('id-ID')}
          </strong>{' '}
          buku aktif.
        </span>
        {books.length > displayedBooks.length && (
          <span className="text-slate-500">
            Ubah pilihan &ldquo;Tampilkan&rdquo; di kanan atas untuk melihat lebih banyak.
          </span>
        )}
      </div>
    </section>
  );
}

export default BookTable;
