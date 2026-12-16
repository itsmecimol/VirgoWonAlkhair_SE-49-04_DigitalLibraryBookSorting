function BookTable({ books, limit = 10 }) {
    const displayedBooks = books.slice(0, limit);

    return (
        <div className="table-container">
            <table className="book-table">
                <thead>
                    <tr>
                        <th>No.</th>
                        <th>Title</th>
                        <th>Authors</th>
                        <th>Category</th>
                        <th>Publisher</th>
                    </tr>
                </thead>

                <tbody>
                    {displayedBooks.map((book, index) => (
                        <tr key={`${book.Title}-${index}`}>
                            <td>{index + 1}</td>
                            <td>{book.Title || '-'}</td>
                            <td>{book.Authors || '-'}</td>
                            <td>{book.Category || '-'}</td>
                            <td>{book.Publisher || '-'}</td>
                        </tr>
                    ))}

                    {displayedBooks.length === 0 && (
                        <tr>
                            <td colSpan="5">Tidak ada data buku.</td>
                        </tr>
                    )}
                </tbody>
            </table>

            <p className="table-info">
                Menampilkan {displayedBooks.length.toLocaleString('id-ID')} dari{' '}
                {books.length.toLocaleString('id-ID')} buku.
            </p>
        </div>
    );
}

export default BookTable;