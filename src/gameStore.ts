import { create } from 'zustand';
import { DefenseType } from './gameData';

export type WaveState = 'idle' | 'in-progress' | 'complete' | 'gameover';

export interface GameState {
  points: number;
  cash: number;
  wave: number;
  selectedType: DefenseType | null;
  waveState: WaveState;
  baseHealth: number;
  setPoints: (points: number) => void;
  setCash: (cash: number) => void;
  setWave: (wave: number) => void;
  setSelectedType: (type: DefenseType | null) => void;
  setWaveState: (state: WaveState) => void;
  setBaseHealth: (health: number) => void;
}

export const useGameStore = create<GameState>((set) => ({
  points: 0,
  cash: 50,
  wave: 1,
  selectedType: null,
  waveState: 'idle',
  baseHealth: 100,
  setPoints: (points) => set({ points }),
  setCash: (cash) => set({ cash }),
  setWave: (wave) => set({ wave }),
  setSelectedType: (type) => set({ selectedType: type }),
  setWaveState: (state) => set({ waveState: state }),
  setBaseHealth: (health) => set({ baseHealth: health }),
}));
