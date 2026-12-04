/** A list of `length` items, the item at each index made by `callback`: `repeat(3, (index) => …)`. */
export function repeat<T>(length: number, callback: (index: number) => T): T[] {
  if (!Number.isSafeInteger(length) || length < 0) {
    throw new RangeError('length must be a non-negative safe integer');
  }

  return Array.from({ length }, (_, index) => callback(index));
}
