/**
 * Best Case:
 * Mengambil n buku dari satu kategori yang sama.
 * Digunakan untuk menguji efisiensi 3-way partitioning
 * ketika seluruh elemen memiliki kategori yang sama.
 */
export function createBestCase(books, size) {
  const categoryCounts = new Map();

  for (const book of books) {
    const category = String(book.Category ?? '');
    categoryCounts.set(category, (categoryCounts.get(category) || 0) + 1);
  }

  let selectedCategory = null;

  for (const [category, count] of categoryCounts) {
    if (count >= size) {
      selectedCategory = category;
      break;
    }
  }

  if (selectedCategory === null) {
    throw new Error(`Tidak ditemukan kategori dengan minimal ${size} buku.`);
  }

  const result = [];

  for (const book of books) {
    if (String(book.Category ?? '') === selectedCategory) {
      result.push(book);
    }

    if (result.length === size) break;
  }

  return result;
}

export function createAverageCase(books) {
  const result = [...books];

  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }

  return result;
}

export function createDescendingCase(books) {
  const result = [...books];

  for (let i = 0; i < result.length - 1; i++) {
    let maxIndex = i;

    for (let j = i + 1; j < result.length; j++) {
      const categoryJ = String(result[j].Category ?? '');
      const categoryMax = String(result[maxIndex].Category ?? '');

      if (
        categoryJ.localeCompare(categoryMax, 'en', {
          sensitivity: 'base',
        }) > 0
      ) {
        maxIndex = j;
      }
    }

    if (maxIndex !== i) {
      [result[i], result[maxIndex]] = [result[maxIndex], result[i]];
    }
  }

  return result;
}
