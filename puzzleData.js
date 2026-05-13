/**
 * PUZZLE_DB
 * Hardcoded puzzles for specific levels.
 * If a category/type/difficulty has fewer than 20 entries, 
 * the game will automatically fallback to procedural generation 
 * to ensure all 20 nodes have unique content.
 */
const PUZZLE_DB = {
  logic: {
    pattern: { easy: [], medium: [], hard: [], expert: [] },
    oddone: { easy: [], medium: [] },
    sequence: { easy: [], medium: [] },
    syllogism: { easy: [], medium: [] },
    wordscramble: { easy: [], medium: [] }
  },
  memory: {
    cardmatch: { easy: [] },

    numberrecall: { easy: [] },
    missingitem: { easy: [] },
    speedpairs: { easy: [] }
  },
  number: {
    quickmath: { easy: [], medium: [] },
    missingnumber: { easy: [], medium: [] },
    sudoku: { easy: [] },
    mathchain: { easy: [] },
    primehunter: { easy: [] }
  },
  reflex: {
    reflextap: { easy: [], medium: [] },
    aimtrainer: { easy: [], medium: [] },
    dodger: { easy: [], medium: [] },
    rapidcolor: { easy: [], medium: [] },
    speedtype: { easy: [], medium: [] }
  },
  quiz: {
    gktrivia: { easy: [], medium: [] },
    mathquiz: { easy: [], medium: [] },
    sciencequiz: { easy: [], medium: [] },
    historyquiz: { easy: [], medium: [] },
    techquiz: { easy: [], medium: [] }
  }
};
