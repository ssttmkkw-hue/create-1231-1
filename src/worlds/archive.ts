import type { WorldFactory } from './types';

/** Placeholder: this world is not built yet and is marked unfinished in the level list. */
export const build: WorldFactory = () => {
  throw new Error('world not available');
};
