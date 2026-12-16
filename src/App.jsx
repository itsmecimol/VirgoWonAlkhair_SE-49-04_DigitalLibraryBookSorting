import { useEffect, useState } from 'react';
import { loadBooks } from './services/bookService';
import { sortBooks } from './services/sortingStrategy';
import AlgorithmSelector from './components/AlgorithmSelector';
import BookTable from './components/BookTable';
import './App.css';

function App() {
  const [books, setBooks] = useState([]);
  const [displayBooks, setDisplayBooks] = useState([]);
  const [algorithm, setAlgorithm] = useState('selection');
  const [loading, setLoading] = useState(true);
  const [sorting, setSorting] = useState(false);
  const [error, setError] = useState('');
  const [sortResult, setSortResult] = useState(null);

  useEffect(() => {
    async function fetchBooks() {
      try {
        const data = await loadBooks();
        setBooks(data);
        setDisplayBooks(data);
      } catch (err) {
        setError(err.message || 'Gagal memuat dataset.');
      } finally {
        setLoading(false);
      }
    }

    fetchBooks();
  }, []);

  function handleSort() {
    setSorting(true);

    try {
      const result = sortBooks(books, algorithm);

      setDisplayBooks(result.sortedBooks);
      setSortResult(result);
    } catch (err) {
      setError(err.message || 'Gagal mengurutkan buku.');
    } finally {
      setSorting(false);
    }
  }

  return (
    <main className="app">
      <h1>Digital Library Book Sorting</h1>

      <p>
        Aplikasi pengurutan buku berdasarkan kategori
        menggunakan Selection Sort dan Quick Sort.
      </p>

      <section className="dataset-section">
        <h2>Status Dataset</h2>

        {loading && <p>Sedang memuat dataset...</p>}
        {error && <p>Error: {error}</p>}

        {!loading && !error && (
          <>
            <h3>Dataset berhasil dimuat!</h3>

            <p>
              Total buku: {books.length.toLocaleString('id-ID')}
            </p>

            <AlgorithmSelector
              algorithm={algorithm}
              setAlgorithm={setAlgorithm}
              onSort={handleSort}
              sorting={sorting}
            />

            {sortResult && (
              <section className="result-section">
                <h2>Hasil Pengurutan</h2>

                <p>Algoritma: {sortResult.algorithm}</p>

                <p>
                  Waktu eksekusi:{' '}
                  {sortResult.executionTime.toFixed(4)} ms
                </p>

                <p>
                  Jumlah perbandingan:{' '}
                  {sortResult.comparisons.toLocaleString('id-ID')}
                </p>
              </section>
            )}

            <h2>Daftar Buku</h2>

            <BookTable books={displayBooks} limit={10} />
          </>
        )}
      </section>
    </main>
  );
}

export default App;