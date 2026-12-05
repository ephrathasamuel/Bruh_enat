import { describe, expect, it } from 'vitest';
import { km, nearestTown } from './nearest';

describe('nearest town', () => {
  it('finds Addis Ababa for Addis coordinates', () => {
    expect(nearestTown(9.03, 38.74).name).toBe('Addis Ababa');
  });

  it('finds Mekelle for northern coordinates', () => {
    expect(nearestTown(13.50, 39.47).name).toBe('Mekelle');
  });

  it('distance is zero for the same point', () => {
    expect(km(9, 38, 9, 38)).toBe(0);
  });
});
