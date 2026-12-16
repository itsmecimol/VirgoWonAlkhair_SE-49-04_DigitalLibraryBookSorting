import { selectionSort } from './selectionSort.js';
import { quickSort } from './quickSort.js';

const sampleBooks = [
  { Title: 'Book A', Category: 'Zoology' },
  { Title: 'Book B', Category: 'History' },
  { Title: 'Book C', Category: 'Art' },
  { Title: 'Book D', Category: 'History' },
  { Title: 'Book E', Category: 'Biography' },
];

const selectionResult = selectionSort(sampleBooks);
const quickResult = quickSort(sampleBooks);

console.log('=== SELECTION SORT ===');
console.log(
  selectionResult.sortedBooks.map((book) => book.Category)
);
console.log('Comparisons:', selectionResult.comparisons);

console.log('=== QUICK SORT ===');
console.log(
  quickResult.sortedBooks.map((book) => book.Category)
);
console.log('Comparisons:', quickResult.comparisons);

console.log('=== ORIGINAL DATA ===');
console.log(sampleBooks.map((book) => book.Category));
