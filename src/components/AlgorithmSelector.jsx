function AlgorithmSelector({
  algorithm,
  setAlgorithm,
  onSort,
  sorting,
}) {
  return (
    <section className="algorithm-section">
      <h2>Pengaturan Pengurutan</h2>

      <div className="algorithm-controls">
        <label htmlFor="algorithm">
          Pilih Algoritma:
        </label>

        <select
          id="algorithm"
          value={algorithm}
          onChange={(event) => setAlgorithm(event.target.value)}
          disabled={sorting}
        >
          <option value="selection">Selection Sort</option>
          <option value="quick">Quick Sort</option>
        </select>

        <button
          type="button"
          onClick={onSort}
          disabled={sorting}
        >
          {sorting ? 'Mengurutkan...' : 'Urutkan Buku'}
        </button>
      </div>
    </section>
  );
}

export default AlgorithmSelector;
