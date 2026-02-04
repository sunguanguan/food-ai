
export interface MacroStats {
  carbs: number;
  protein: number;
  fat: number;
}

export interface Meal {
  id: string;
  name: string;
  description: string;
  calories: number;
  type: 'Breakfast' | 'Lunch' | 'Dinner' | 'Snack';
  time: string;
  macros: MacroStats;
  details?: {
    fiber: string;
    sugar: string;
    sodium: string;
  };
  imageUrl?: string;
}

export interface DailyLog {
  goal: number;
  macroGoals: MacroStats;
  eaten: number;
  meals: Meal[];
}

export type MultiDayLogs = Record<string, DailyLog>;

export enum AppView {
  DASHBOARD = 'DASHBOARD',
  CAMERA = 'CAMERA',
  DETAILS = 'DETAILS',
  SETTINGS = 'SETTINGS',
  TEXT_INPUT = 'TEXT_INPUT',
  WEEKLY_ANALYSIS = 'WEEKLY_ANALYSIS'
}
