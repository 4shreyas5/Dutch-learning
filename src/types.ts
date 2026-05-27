export interface VocabItem {
  id: string;
  word: string;
  article?: 'de' | 'het' | '';
  phonetic: string;
  english: string;
  category: string;
  level: 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';
  exampleDutch: string;
  exampleEnglish: string;
}

export type ExerciseType = 'TRANSLATION' | 'MULTIPLE_CHOICE' | 'WORD_BANK' | 'FLASHCARD' | 'LISTENING';

export interface Exercise {
  id: string;
  type: ExerciseType;
  // Type A (Translation) & C (Word bank) & D (Flashcard) & E (Listening) properties
  questionText: string; // The prompt, e.g., "Translate this sentence" or Dutch word
  targetPhonetic?: string; // Phonetic drill text
  englishPhrase?: string; // English translation or prompt
  dutchPhrase?: string; // Dutch pronunciation or phrase
  
  // Options for Multiple choice (Type B) or Listening (Type E)
  options?: string[];
  correctAnswer: string; // Correct answer string
  
  // Scrambled tiles for Word Bank (Type C)
  wordBankTiles?: string[]; // e.g., ["Ik", "ben", "een", "man"]
}

export interface Lesson {
  id: string;
  title: string;
  description: string;
  timeEstimate: string; // e.g., "5 min"
  xpReward: number;
  exercises: Exercise[];
}

export interface Unit {
  id: string;
  unitNumber: number;
  title: string;
  description: string;
  lessons: Lesson[];
}

export interface CourseLevel {
  id: 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';
  name: string;
  description: string;
  colorClass: string;
  units: Unit[];
}

export interface UserStats {
  xp: number;
  level: number;
  currentStreak: number;
  longestStreak: number;
  lastActiveDate: string | null; // YYYY-MM-DD
  lessonsCompleted: string[]; // lessonIds
  bookmarkedVocab: string[]; // vocabIds
  unlockedAchievements: string[]; // achievementIds
  weeklyXp: { [dateStr: string]: number }; // YYYY-MM-DD -> XP
  
  // Onboarding parameters
  onboarded: boolean;
  username: string;
  goal: string; // 'Residential Visa' | 'Travel' | 'Work' | 'Move to Netherlands' | 'General Learning'
  dailyGoalMinutes: number; // 5 | 10 | 15 | 20
  placement: string; // 'beginner' | 'some' | 'intermediate'
  avatar: string; // emoji character
  joinedDate: string; // YYYY-MM-DD
  soundEnabled: boolean;
  dailyReminderEnabled: boolean;
  themeMode: 'dark' | 'light';
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  progressText: string;
  unlockedAt?: string;
  category: 'lesson' | 'streak' | 'xp' | 'vocab' | 'time' | 'perfect';
}
