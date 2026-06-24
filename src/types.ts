export type Category =
  | 'Frontend'
  | 'Backend'
  | 'Build/Tooling'
  | 'Data/ORM'
  | 'Runtime';

export interface TrackedPackage {
  name: string;
  category: Category;
}

export interface PackageResult {
  name: string;
  category: Category;
  zScore: number;
  recentTotal: number;
  baselineMean: number;
  baselineStd: number;
  sparklineData: number[];
  dailyData: number[];
}

export type HeatLevel = 'cold' | 'warm' | 'hot' | 'blazing';
