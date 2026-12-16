/**
 * Selection Sort
 * Mengurutkan buku berdasarkan kategori secara ascending (A-Z).
 *
 * @param {Array} books - Array objek buku.
 * @returns {Object} Array buku yang sudah diurutkan dan jumlah perbandingan.
 */
export function selectionSort(books) {
  const result = [...books];
  let comparisons = 0;

  for (let i = 0; i < result.length - 1; i++) {
    let minIndex = i;

    for (let j = i + 1; j < result.length; j++) {
      comparisons++;

      const currentCategory = String(result[j].Category ?? '');
      const minCategory = String(result[minIndex].Category ?? '');

      if (
        currentCategory.localeCompare(minCategory, 'en', {
          sensitivity: 'base',
        }) < 0
      ) {
        minIndex = j;
      }
    }

    if (minIndex !== i) {
      [result[i], result[minIndex]] = [result[minIndex], result[i]];
    }
  }

  return {
    sortedBooks: result,
    comparisons,
  };
}
