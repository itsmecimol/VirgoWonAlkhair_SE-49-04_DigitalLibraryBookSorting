import Papa from 'papaparse';

export async function loadBooks(onProgress) {
  onProgress?.({ phase: 'downloading', percent: 0 });

  const response = await fetch('/data/books.csv');

  if (!response.ok) {
    throw new Error(`Gagal memuat dataset: ${response.status}`);
  }

  let csvText = '';
  const totalBytes = Number(response.headers.get('content-length')) || 0;

  if (response.body?.getReader) {
    const reader = response.body.getReader();
    const decoder = new TextDecoder('utf-8');
    let loadedBytes = 0;

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      loadedBytes += value.byteLength;
      csvText += decoder.decode(value, { stream: true });

      if (totalBytes > 0) {
        onProgress?.({
          phase: 'downloading',
          percent: Math.min(95, Math.round((loadedBytes / totalBytes) * 100)),
          loadedBytes,
          totalBytes,
        });
      } else {
        onProgress?.({
          phase: 'downloading',
          percent: null,
          loadedBytes,
          totalBytes: 0,
        });
      }
    }

    csvText += decoder.decode();
  } else {
    csvText = await response.text();
  }

  onProgress?.({ phase: 'parsing', percent: 96 });

  const result = Papa.parse(csvText, {
    header: true,
    skipEmptyLines: true,
    transformHeader: (header) => header.replace(/^[`"\\]+|[`"\\]+$/g, '').trim(),
  });

  if (result.errors.length > 0) {
    console.warn('Peringatan saat membaca CSV:', result.errors);
  }

  onProgress?.({ phase: 'done', percent: 100 });
  return result.data;
}
