import type { Hint, Tile } from '../types/game';
import { applyOperator, OPERATORS } from './fraction';
import { hasSolution } from './solver';

export function findHint(tiles: readonly Tile[]): Hint | null {
  for (const left of tiles) {
    for (const right of tiles) {
      if (left.id === right.id) {
        continue;
      }

      for (const operator of OPERATORS) {
        const result = applyOperator(left.value, operator, right.value);

        if (result === null) {
          continue;
        }

        const remaining = tiles
          .filter((tile) => tile.id !== left.id && tile.id !== right.id)
          .map((tile) => tile.value);

        if (hasSolution([...remaining, result])) {
          return {
            leftId: left.id,
            rightId: right.id,
            leftValue: left.value,
            rightValue: right.value,
            operator,
            result,
          };
        }
      }
    }
  }

  return null;
}
