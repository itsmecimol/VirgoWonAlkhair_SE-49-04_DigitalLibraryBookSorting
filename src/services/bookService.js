import Papa from 'papaparse';

export async function loadBooks() {
  try {
    const response = await fetch('/data/books.csv');

    if (!response.ok) {
      throw new Error(`Gagal memuat dataset: ${response.status}`);
    }

    const csvText = await response.text();

    const result = Papa.parse(csvText, {
      header: true,
      skipEmptyLines: true,
      transformHeader: (header) => header.replace(/^[`"\\]+|[`"\\]+$/g, '').trim(),
    });

    if (result.errors.length > 0) {
      console.warn('Peringatan saat membaca CSV:', result.errors);
    }

    return result.data;
  } catch (error) {
    console.error('Gagal membaca dataset:', error);
    throw error;
  }
}