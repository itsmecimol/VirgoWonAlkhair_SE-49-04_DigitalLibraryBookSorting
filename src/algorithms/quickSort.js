/**
 * Quick Sort
 * Mengurutkan buku berdasarkan kategori secara ascending (A-Z).
 *
 * Menggunakan Lomuto Partition dengan pivot elemen terakhir.
 *
 * @param {Array} books - Array objek buku.
 * @returns {Object} Array buku yang sudah diurutkan dan jumlah perbandingan.
 */
export function quickSort(books) {
  const result = [...books];
  let comparisons = 0;

  function partition(low, high) {
    const pivot = String(result[high].Category ?? '');
    let i = low - 1;

    for (let j = low; j < high; j++) {
      comparisons++;

      const currentCategory = String(result[j].Category ?? '');

      if (
        currentCategory.localeCompare(pivot, 'en', {
          sensitivity: 'base',
        }) <= 0
      ) {
        i++;
        [result[i], result[j]] = [result[j], result[i]];
      }
    }

    [result[i + 1], result[high]] = [result[high], result[i + 1]];

    return i + 1;
  }

  function sort(low, high) {
    if (low < high) {
      const pivotIndex = partition(low, high);

      sort(low, pivotIndex - 1);
      sort(pivotIndex + 1, high);
    }
  }

  sort(0, result.length - 1);

  return {
    sortedBooks: result,
    comparisons,
  };
}
