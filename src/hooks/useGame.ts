import { useEffect, useReducer } from 'react';

import type { Difficulty, GameState, Operator, Random } from '../types/game';
import { createGameState, gameReducer } from '../utils/game';
import { generateHand } from '../utils/puzzle';
import { loadProgress, saveProgress } from '../utils/storage';

function createInitialState(random: Random): GameState {
  const progress = loadProgress();
  const hand = generateHand(progress.difficulty, random);

  return createGameState(progress.difficulty, hand, progress.stats);
}

export function useGame(random: Random = Math.random) {
  const [state, dispatch] = useReducer(gameReducer, random, createInitialState);

  useEffect(() => {
    saveProgress({ difficulty: state.difficulty, stats: state.stats });
  }, [state.difficulty, state.stats]);

  const startRound = (difficulty: Difficulty) => {
    const previous = state.initialTiles.map((tile) => tile.value.numerator);
    const hand = generateHand(difficulty, random, previous);

    dispatch({ type: 'new-round', difficulty, hand });
  };

  const selectTile = (tileId: number) => {
    dispatch({ type: 'select-tile', tileId });
  };

  const selectOperator = (operator: Operator) => {
    dispatch({ type: 'select-operator', operator });
  };

  const showHint = () => {
    dispatch({ type: 'hint' });
  };

  const undo = () => {
    dispatch({ type: 'undo' });
  };

  const reset = () => {
    dispatch({ type: 'reset' });
  };

  const newPuzzle = () => {
    startRound(state.difficulty);
  };

  const changeDifficulty = (difficulty: Difficulty) => {
    if (difficulty !== state.difficulty) {
      startRound(difficulty);
    }
  };

  return {
    state,
    selectTile,
    selectOperator,
    showHint,
    undo,
    reset,
    newPuzzle,
    changeDifficulty,
  };
}
