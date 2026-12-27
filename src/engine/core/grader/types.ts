export type TechniqueName = 
  | 'Naked Single' 
  | 'Hidden Single'
  | 'Pointing Pair/Triple'
  | 'Box/Line Reduction'
  | 'Naked Pair'
  | 'Hidden Pair'
  | 'Naked Triple'
  | 'Hidden Triple'
  | 'X-Wing'
  | 'XY-Wing'
  | 'Skyscraper'
  | 'Two-String Kite'
  | 'Swordfish'
  | 'Unique Rectangle Type 1';

export interface StepAction {
  type: 'place' | 'eliminate';
  cell: number;
  digit: number;
}

export interface SolveStep {
  technique: TechniqueName;
  actions: StepAction[];
  causeCells: number[]; // Bu mantığın işlemesine sebep olan referans hücreler
  difficultyScore: number; // SE Score karşılığı
  effortScore: number; // HoDoKu efor (ceza) karşılığı
}

export interface GraderResult {
  isSolvableByLogic: boolean;
  steps: SolveStep[];
  totalHumanScore: number; // Kümülatif Efor puanı
  maxDifficulty: number; // En zor tekniğin SE puanı
  difficultyLevel: 'Kolay' | 'Orta' | 'Zor' | 'Uzman' | 'Usta';
}

export const TECHNIQUE_SCORES: Record<TechniqueName, { diff: number; effort: number }> = {
  'Naked Single': { diff: 1.0, effort: 1 },
  'Hidden Single': { diff: 1.2, effort: 2 },
  'Pointing Pair/Triple': { diff: 1.7, effort: 10 },
  'Box/Line Reduction': { diff: 1.9, effort: 12 },
  'Naked Pair': { diff: 2.0, effort: 15 },
  'Hidden Pair': { diff: 2.5, effort: 20 },
  'Naked Triple': { diff: 3.0, effort: 25 },
  'Hidden Triple': { diff: 3.2, effort: 30 },
  'X-Wing': { diff: 3.6, effort: 40 },
  'XY-Wing': { diff: 4.2, effort: 50 },
  'Skyscraper': { diff: 4.5, effort: 60 },
  'Two-String Kite': { diff: 4.6, effort: 60 },
  'Swordfish': { diff: 5.2, effort: 100 },
  'Unique Rectangle Type 1': { diff: 4.8, effort: 80 }
};