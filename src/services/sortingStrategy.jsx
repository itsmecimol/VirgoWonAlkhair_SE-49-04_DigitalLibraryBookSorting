import { selectionSort } from '../algorithms/selectionSort';
import { quickSort } from '../algorithms/quickSort';

export const sortingStrategies = {
  selection: {
    name: 'Selection Sort',
    execute: selectionSort,
  },

  quick: {
    name: 'Quick Sort',
    execute: quickSort,
  },
};

export function sortBooks(books, algorithm) {
  const strategy = sortingStrategies[algorithm];

  if (!strategy) {
    throw new Error('Algoritma tidak dikenal.');
  }

  const startTime = performance.now();

  const result = strategy.execute(books);

  const endTime = performance.now();

  return {
    ...result,
    algorithm: strategy.name,
    executionTime: endTime - startTime,
  };
}