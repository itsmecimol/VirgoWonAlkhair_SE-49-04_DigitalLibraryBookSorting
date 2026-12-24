/**
 * Quick Sort
 * Mengurutkan buku berdasarkan kategori secara ascending (A-Z).
 *
 * Menggunakan 3-Way Partitioning dengan pivot elemen terakhir.
 *
 * @param {Array} books - Array objek buku.
 * @returns {Object} Array buku yang sudah diurutkan dan jumlah perbandingan.
 */
export function quickSort(books) {
  const result = [...books];
  let comparisons = 0;

  function compareCategories(a, b) {
    comparisons++;

    const categoryA = String(a.Category ?? '');
    const categoryB = String(b.Category ?? '');

    return categoryA.localeCompare(categoryB, 'en', {
      sensitivity: 'base',
    });
  }

  function sort(low, high) {
    if (low >= high) return;

    const pivot = result[high];

    let less = low;
    let current = low;
    let greater = high;

    while (current <= greater) {
      const comparison = compareCategories(result[current], pivot);

      if (comparison < 0) {
        [result[less], result[current]] = [
          result[current],
          result[less],
        ];

        less++;
        current++;
      } else if (comparison > 0) {
        [result[current], result[greater]] = [
          result[greater],
          result[current],
        ];

        greater--;
      } else {
        current++;
      }
    }

    sort(low, less - 1);
    sort(greater + 1, high);
  }

  sort(0, result.length - 1);

  return {
    sortedBooks: result,
    comparisons,
  };
}
