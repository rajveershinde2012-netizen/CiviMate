
export enum CivicCategory {
  GARBAGE = 'Garbage Management',
  WATER = 'Water Supply',
  TRAFFIC = 'Traffic',
  SAFETY = 'Public Safety',
  EDUCATION = 'Education',
  OTHER = 'General Inquiry'
}

export type AppLanguage = 'English' | 'Hindi' | 'Telugu' | 'Marathi';

export interface CivicResponse {
  category: CivicCategory;
  problemExplanation: string; // Always simple English
  localExplanation: string; // In the requested language script
  immediateSteps: string[]; // In the requested language
  preventiveTips: string[]; // In the requested language
  detectedLanguage: string; // The language used in response
}

export interface HistoryItem {
  id: string;
  timestamp: number;
  complaint: string;
  result: CivicResponse;
  languageUsed: AppLanguage;
}

export interface ComplaintState {
  complaint: string;
  isLoading: boolean;
  result: CivicResponse | null;
  error: string | null;
  activeTab: 'report' | 'history';
  history: HistoryItem[];
  viewingHistoryItem: HistoryItem | null;
  selectedLanguage: AppLanguage;
}
