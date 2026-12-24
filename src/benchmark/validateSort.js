/**
 * Memvalidasi apakah hasil sorting sudah benar.
 *
 * Pemeriksaan:
 * 1. Jumlah buku tidak berubah.
 * 2. Semua buku dari input tetap ada.
 * 3. Kategori sudah terurut A-Z.
 */
export function validateSortedBooks(originalBooks, sortedBooks) {
    // Validasi jumlah buku.
    if (originalBooks.length !== sortedBooks.length) {
        return {
            valid: false,
            message: 'Jumlah buku berubah setelah sorting.',
        };
    }

    // Memastikan tidak ada buku yang hilang atau bertambah.
    const bookCounts = new Map();

    for (const book of originalBooks) {
        bookCounts.set(
            book,
            (bookCounts.get(book) || 0) + 1
        );
    }

    for (const book of sortedBooks) {
        const count = bookCounts.get(book) || 0;

        if (count === 0) {
            return {
                valid: false,
                message: 'Ditemukan buku yang tidak sesuai dengan data input.',
            };
        }

        bookCounts.set(book, count - 1);
    }

    // Memastikan kategori terurut A-Z.
    for (let i = 0; i < sortedBooks.length - 1; i++) {
        const currentCategory = String(
            sortedBooks[i].Category ?? ''
        );

        const nextCategory = String(
            sortedBooks[i + 1].Category ?? ''
        );

        const comparison = currentCategory.localeCompare(
            nextCategory,
            'en',
            { sensitivity: 'base' }
        );

        if (comparison > 0) {
            return {
                valid: false,
                message: `Urutan kategori salah pada posisi ${i} dan ${i + 1}.`,
            };
        }
    }

    return {
        valid: true,
        message: 'Hasil sorting valid.',
    };
}