import { useState, useEffect, useMemo } from 'react';
import { UserStats, Lesson, Achievement } from './types';
import { ACHIEVEMENT_DEFINITIONS } from './data/curriculum';

// Subcomponents
import Onboarding from './components/Onboarding';
import CourseMap from './components/CourseMap';
import VocabBank from './components/VocabBank';
import PracticeDeck from './components/PracticeDeck';
import ProfileStats from './components/ProfileStats';
import LessonEngine from './components/LessonEngine';

// Icons
import { 
  Home, 
  BookOpen, 
  Layers, 
  BookMarked, 
  User, 
  Settings, 
  Flame, 
  Award, 
  Heart, 
  HelpCircle, 
  Volume2, 
  VolumeX, 
  Sparkles,
  RefreshCw,
  LogOut
} from 'lucide-react';

const DEFAULT_STATS: UserStats = {
  xp: 0,
  level: 1,
  currentStreak: 0,
  longestStreak: 0,
  lastActiveDate: null,
  lessonsCompleted: [],
  bookmarkedVocab: [],
  unlockedAchievements: [],
  weeklyXp: {},
  onboarded: false,
  username: 'Academy Scholar',
  goal: 'General Learning',
  dailyGoalMinutes: 10,
  placement: 'beginner',
  avatar: '🧔',
  joinedDate: new Date().toISOString().split('T')[0],
  soundEnabled: true,
  dailyReminderEnabled: false,
  themeMode: 'dark'
};

const DUTCH_TIPS = [
  { id: 1, title: 'Concept of Gezelligheid', body: '"Gezellig" has no direct translation. It describes a cozy, warm, social space with friends, candles, comfort, and direct intimacy combined.' },
  { id: 2, title: 'The Polder Model', body: 'Dutch consultation tradition ("polderen") means working together to achieve consensus across opposing views. Consensus is highly prized over dominance.' },
  { id: 3, title: 'Strictly S&OV Order', body: 'In normal sentences, verbs sit in second place. But inside sub-clauses (bijzinnen), the conjugated verb is pushed at the absolute end. E.g., "...omdat ik Nederlands leer."' },
  { id: 4, title: 'De vs Het Articles', body: 'About 80% of nouns are "De" words, while neuter singulars are "Het". Pro tip: ALL dimunitives ending with "-tje" are strictly "Het" words! E.g., "Het fietsenrekje".' },
  { id: 5, title: 'Riding the Fietspad', body: 'The red cycle path is holy ground. Do not walk on it unless you want to hear frantic, direct bell rings! Over 22 million bikes exist in NL &mdash; more than the people!' },
  { id: 6, title: 'Dutch Directness', body: 'Dutch honesty is sometimes seen as blunt. But they view it as efficient, transparent, and respectful. In professional circles, critiques are welcome.' }
];

export default function App() {
  const [stats, setStats] = useState<UserStats>(DEFAULT_STATS);
  const [activeTab, setActiveTab] = useState<'home' | 'learn' | 'practice' | 'vocab' | 'profile'>('home');
  const [activeLesson, setActiveLesson] = useState<Lesson | null>(null);
  
  // Rotating tips state
  const [tipIndex, setTipIndex] = useState(0);

  // Settings & Resets configurations
  const [showSettings, setShowSettings] = useState(false);
  const [showConfirmReset, setShowConfirmReset] = useState(false);

  // Notifications / Celebrations
  const [toasts, setToasts] = useState<string[]>([]);
  const [unlockedBadgeCelebration, setUnlockedBadgeCelebration] = useState<Achievement | null>(null);

  // Load from local localStorage on start
  useEffect(() => {
    try {
      const saved = localStorage.getItem('learnnl_stats_db');
      if (saved) {
        const parsed = JSON.parse(saved);
        // Fallback checks for newly added stats variables
        setStats({
          ...DEFAULT_STATS,
          ...parsed,
          weeklyXp: parsed.weeklyXp || {}
        });
      }
    } catch (e) {
      console.error('Failed reading credential states from local database.', e);
    }
  }, []);

  // Save to locale storage on updates
  const saveStats = (updated: UserStats) => {
    setStats(updated);
    try {
      localStorage.setItem('learnnl_stats_db', JSON.stringify(updated));
    } catch (e) {
      console.error('Failed saving stats.', e);
    }
  };

  // Add small notification popup
  const showToast = (message: string) => {
    setToasts(prev => [...prev, message]);
    setTimeout(() => {
      setToasts(prev => prev.slice(1));
    }, 3200);

    // Optional audio confirmation feedback pop click
    if (stats.soundEnabled && 'AudioContext' in window) {
      try {
        const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.frequency.setValueAtTime(600, audioCtx.currentTime);
        gain.gain.setValueAtTime(0.04, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.12);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.12);
      } catch (err) {}
    }
  };

  // Onboarding Completed event
  const handleOnboardingComplete = (data: Partial<UserStats>) => {
    const updated: UserStats = {
      ...stats,
      ...data,
      onboarded: true
    };
    saveStats(updated);
    showToast('Credentials customized! Welcome to LearnNL.');
    
    // Auto unlock Badge "Clear Vision" goal setter
    auditAchievements(updated);
  };

  // Audits and awards badges shelf
  const auditAchievements = (currentStats: UserStats, newlyUnlockedId?: string) => {
    const newlyUnlocked: string[] = [...currentStats.unlockedAchievements];
    let changed = false;

    // 1. Onboard goal set
    if (currentStats.onboarded && !newlyUnlocked.includes('goal_setter')) {
      newlyUnlocked.push('goal_setter');
      changed = true;
    }

    // 2. First steps
    if (currentStats.lessonsCompleted.length >= 1 && !newlyUnlocked.includes('first_lesson')) {
      newlyUnlocked.push('first_lesson');
      changed = true;
    }

    // 3. Streak 3, 7, 30
    if (currentStats.currentStreak >= 3 && !newlyUnlocked.includes('streak_3')) {
      newlyUnlocked.push('streak_3');
      changed = true;
    }
    if (currentStats.currentStreak >= 7 && !newlyUnlocked.includes('streak_7')) {
      newlyUnlocked.push('streak_7');
      changed = true;
    }
    if (currentStats.currentStreak >= 30 && !newlyUnlocked.includes('streak_30')) {
      newlyUnlocked.push('streak_30');
      changed = true;
    }

    // 4. Vocabulary bookmarks count >= 15
    if (currentStats.bookmarkedVocab.length >= 15 && !newlyUnlocked.includes('vocab_pro')) {
      newlyUnlocked.push('vocab_pro');
      changed = true;
    }

    // 5. XP limit bounds > 1000
    if (currentStats.xp >= 1000 && !newlyUnlocked.includes('xp_guru')) {
      newlyUnlocked.push('xp_guru');
      changed = true;
    }

    // 6. Level complete A1
    // all 12 A1 lesson id lists
    const a1LessonIds = ['a1_u1_l1', 'a1_u1_l2', 'a1_u1_l3', 'a1_u2_l1', 'a1_u2_l2', 'a1_u2_l3', 'a1_u3_l1', 'a1_u3_l2', 'a1_u3_l3', 'a1_u4_l1', 'a1_u4_l2', 'a1_u4_l3'];
    const completedA1All = a1LessonIds.every(id => currentStats.lessonsCompleted.includes(id));
    if (completedA1All && !newlyUnlocked.includes('a1_complete')) {
      newlyUnlocked.push('a1_complete');
      changed = true;
    }

    // 7. Level complete B1
    const b1LessonIds = ['b1_u1_l1', 'b1_u1_l2', 'b1_u1_l3', 'b1_u2_l1', 'b1_u2_l2', 'b1_u3_l1', 'b1_u3_l2', 'b1_u4_l1', 'b1_u4_l2'];
    const completedB1All = b1LessonIds.every(id => currentStats.lessonsCompleted.includes(id));
    if (completedB1All && !newlyUnlocked.includes('b1_complete')) {
      newlyUnlocked.push('b1_complete');
      changed = true;
    }

    // 8. Quiz master correct points count (represented in completed lessons * 5)
    if (currentStats.lessonsCompleted.length * 5 >= 50 && !newlyUnlocked.includes('quiz_master')) {
      newlyUnlocked.push('quiz_master');
      changed = true;
    }

    // If change took place, trigger gorgeous badge screen dialog Celebration and sound
    if (changed) {
      const addedId = newlyUnlocked.find(id => !currentStats.unlockedAchievements.includes(id));
      if (addedId) {
        const badgeDef = ACHIEVEMENT_DEFINITIONS.find(a => a.id === addedId);
        if (badgeDef) {
          setUnlockedBadgeCelebration(badgeDef);
          
          // Sound trigger fanfares
          if (currentStats.soundEnabled && 'AudioContext' in window) {
            try {
              const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
              const osc = audioCtx.createOscillator();
              const gain = audioCtx.createGain();
              osc.connect(gain);
              gain.connect(audioCtx.destination);
              osc.frequency.setValueAtTime(440, audioCtx.currentTime); // A4
              osc.frequency.setValueAtTime(554.37, audioCtx.currentTime + 0.15); // C#5
              osc.frequency.setValueAtTime(659.25, audioCtx.currentTime + 0.3); // E5
              osc.frequency.setValueAtTime(880, audioCtx.currentTime + 0.45); // A5
              gain.gain.setValueAtTime(0.06, audioCtx.currentTime);
              gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.95);
              osc.start();
              osc.stop(audioCtx.currentTime + 0.95);
            } catch (ex) {}
          }
        }
      }

      saveStats({
        ...currentStats,
        unlockedAchievements: newlyUnlocked
      });
    }
  };

  // Triggers when a lesson is finished
  const handleLessonFinish = (xpEarned: number, correctRate: number, livesRemainder: number) => {
    if (xpEarned === 0) {
      // Failed or quit
      showToast('Completed with 0 hearts. Keep practicing block translations!');
      setActiveLesson(null);
      return;
    }

    const todayStr = new Date().toISOString().split('T')[0];
    const completedArr = [...stats.lessonsCompleted];
    if (activeLesson && !completedArr.includes(activeLesson.id)) {
      completedArr.push(activeLesson.id);
    }

    // Calculate XP
    const newXp = stats.xp + xpEarned;
    // Level Up rules: 100 XP per level
    const newLevel = Math.floor(newXp / 100) + 1;
    const levelUpOccurred = newLevel > stats.level;

    // Daily and weekly XP calculation
    const weeklyXpObj = { ...stats.weeklyXp };
    weeklyXpObj[todayStr] = (weeklyXpObj[todayStr] || 0) + xpEarned;

    // Calculate streak adjustments
    let newStreak = stats.currentStreak;
    let newLongest = stats.longestStreak;

    if (stats.lastActiveDate === null) {
      newStreak = 1;
    } else {
      const lastDate = new Date(stats.lastActiveDate);
      const todayDate = new Date(todayStr);
      const diffMs = todayDate.getTime() - lastDate.getTime();
      const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

      if (diffDays === 1) {
        newStreak += 1; // Streak continues!
      } else if (diffDays > 1) {
        newStreak = 1; // Broke streak, re-align
      }
    }

    if (newStreak > newLongest) {
      newLongest = newStreak;
    }

    const updated: UserStats = {
      ...stats,
      xp: newXp,
      level: newLevel,
      lessonsCompleted: completedArr,
      lastActiveDate: todayStr,
      weeklyXp: weeklyXpObj,
      currentStreak: newStreak,
      longestStreak: newLongest
    };

    // Audit for achievements e.g. Night owl / Early bird, Perfect lesson
    const currentHour = new Date().getHours();
    const achievementsToAmend = [...updated.unlockedAchievements];

    if (livesRemainder === 3 && !achievementsToAmend.includes('perfect_lesson')) {
      achievementsToAmend.push('perfect_lesson');
    }
    if (currentHour >= 22 && !achievementsToAmend.includes('night_owl')) {
      achievementsToAmend.push('night_owl');
    }
    if (currentHour >= 0 && currentHour < 8 && !achievementsToAmend.includes('early_bird')) {
      achievementsToAmend.push('early_bird');
    }
    
    // Level completion checking or advanced lessons
    if (activeLesson) {
      if (activeLesson.id.startsWith('b2_') && !achievementsToAmend.includes('golden_path')) {
        achievementsToAmend.push('golden_path');
      }
      if (activeLesson.id.startsWith('c2_') && !achievementsToAmend.includes('c2_mastery')) {
        achievementsToAmend.push('c2_mastery');
      }
    }

    const finalUpdated = {
      ...updated,
      unlockedAchievements: achievementsToAmend
    };

    saveStats(finalUpdated);
    setActiveLesson(null);

    if (levelUpOccurred) {
      showToast(`🔥 LEVEL UP! You reached Dutch level ${newLevel}!`);
    } else {
      showToast(`Succeed! Earned +${xpEarned} XP towards metrics progress.`);
    }

    // Audit achievements mapping
    auditAchievements(finalUpdated);
  };

  // Core Bookmarks toggle algorithm
  const handleToggleBookmark = (vocabId: string) => {
    let list = [...stats.bookmarkedVocab];
    if (list.includes(vocabId)) {
      list = list.filter(id => id !== vocabId);
      showToast('Removed phrase from custom study book marks card list.');
    } else {
      list.push(vocabId);
      showToast('Bookmarked to custom review cards queue!');
    }

    const updated = {
      ...stats,
      bookmarkedVocab: list
    };
    saveStats(updated);
    auditAchievements(updated);
  };

  // Calculate current daily progress completion ratio %
  const dailyProgressPercent = useMemo(() => {
    const todayStr = new Date().toISOString().split('T')[0];
    const todayXp = stats.weeklyXp[todayStr] || 0;
    // XP converted from active minutes pledge target. e.g. 10 mins goal translates to 50 XP target
    const targetXp = stats.dailyGoalMinutes * 5; 
    return Math.min(100, Math.round((todayXp / targetXp) * 100));
  }, [stats]);

  // "Continue where you left off" auto resume algorithm
  const resumeNextLessonShortcut = () => {
    // Collect all lessons sequentially
    const a1LessonIds = ['a1_u1_l1', 'a1_u1_l2', 'a1_u1_l3', 'a1_u2_l1', 'a1_u2_l2', 'a1_u2_l3', 'a1_u3_l1', 'a1_u3_l2', 'a1_u3_l3', 'a1_u4_l1', 'a1_u4_l2', 'a1_u4_l3'];
    const a2LessonIds = ['a2_u1_l1', 'a2_u1_l2', 'a2_u1_l3', 'a2_u2_l1', 'a2_u2_l2', 'a2_u2_l3', 'a2_u3_l1', 'a2_u3_l2', 'a2_u3_l2', 'a2_u3_l3', 'a2_u4_l1', 'a2_u4_l2'];
    const b1LessonIds = ['b1_u1_l1', 'b1_u1_l2', 'b1_u1_l3', 'b1_u2_l1', 'b1_u2_l2', 'b1_u3_l1', 'b1_u3_l2', 'b1_u4_l1', 'b1_u4_l2'];
    const b2LessonIds = ['b2_u1_l1', 'b2_u1_l2', 'b2_u2_l1', 'b2_u3_l1'];
    const c1LessonIds = ['c1_u1_l1', 'c1_u2_l1'];
    const c2LessonIds = ['c2_u1_l1', 'c2_u2_l1'];

    const combined = [...a1LessonIds, ...a2LessonIds, ...b1LessonIds, ...b2LessonIds, ...c1LessonIds, ...c2LessonIds];
    const firstIncomplete = combined.find(id => !stats.lessonsCompleted.includes(id)) || 'a1_u1_l1';
    
    // Find matching course lesson in static dataset
    const { COURSE_LEVELS_DATA } = require('./data/curriculum'); // Dynamically loaded
    let foundLesson: Lesson | null = null;
    COURSE_LEVELS_DATA.forEach((lvl: any) => {
      lvl.units.forEach((u: any) => {
        u.lessons.forEach((l: any) => {
          if (l.id === firstIncomplete) foundLesson = l;
        });
      });
    });

    if (foundLesson) {
      setActiveLesson(foundLesson);
      showToast(`Resuming Lesson segment: ${foundLesson!.title}`);
    } else {
      showToast('All standard curiculum paths finished! Practice Flashcards!');
    }
  };

  // Reset database safely
  const handleFullReset = () => {
    localStorage.removeItem('learnnl_stats_db');
    setStats({
      ...DEFAULT_STATS,
      joinedDate: new Date().toISOString().split('T')[0]
    });
    setShowSettings(false);
    setShowConfirmReset(false);
    setActiveTab('home');
    showToast('Academy progress wiped successfully.');
  };

  // Rendering Onboarding sequence if user is not onboarded
  if (!stats.onboarded) {
    return <Onboarding onComplete={handleOnboardingComplete} />;
  }

  // Active Lesson Overlay portal
  if (activeLesson) {
    return (
      <LessonEngine 
        lesson={activeLesson}
        onCancel={() => {
          setActiveLesson(null);
          showToast('Lesson terminated.');
        }}
        onFinish={handleLessonFinish}
        onShowToast={showToast}
      />
    );
  }

  return (
    <div id="schoolPlatformWrapper" className={`min-h-screen max-w-[1200px] mx-auto border-x border-[#1E2D45] flex flex-col md:flex-row bg-[#0A1628] text-text-primary transition-colors ${
      stats.themeMode === 'light' ? 'bg-[#FAF8F2] text-[#0A1628] border-opacity-30' : ''
    }`}>
      
      {/* Toast notifications rendering engine */}
      <div className="fixed bottom-24 right-6 space-y-2 z-50 pointer-events-none">
        {toasts.map((t, i) => (
          <div 
            key={i} 
            className="bg-accent-orange text-text-primary font-bold px-4 py-3 rounded-xl shadow-2xl text-xs flex items-center gap-2 border border-accent-gold/20 animate-bounce"
          >
            <Sparkles className="w-3.5 h-3.5 fill-text-primary text-text-primary" />
            <span>{t}</span>
          </div>
        ))}
      </div>

      {/* DETAILED ACADEMY CELEBRATION MODAL FOR HIGH-END BADGES */}
      {unlockedBadgeCelebration && (
        <div className="fixed inset-0 bg-[#000]/80 flex items-center justify-center p-6 z-55 animate-fade-in">
          <div className="bg-bg-elevated border-2 border-accent-gold max-w-sm w-full p-8 rounded-2xl shadow-3xl text-center space-y-6 animate-scale-up relative overflow-hidden">
            
            {/* Gloss background shimmer animation */}
            <div className="absolute top-0 bottom-0 left-[-50%] w-[20%] skew-x-[-30deg] bg-gradient-to-r from-transparent via-text-primary/10 to-transparent animate-pulse" />

            <div className="w-20 h-20 rounded-full bg-accent-gold/10 border-2 border-accent-gold flex items-center justify-center text-4xl mx-auto shadow-2xl">
              {unlockedBadgeCelebration.icon}
            </div>

            <div>
              <span className="text-[10px] tracking-widest text-accent-gold font-bold uppercase block">New Achievement Unlocked</span>
              <h3 className="text-3xl font-bold serif-font text-text-primary mt-2">
                {unlockedBadgeCelebration.title}
              </h3>
              <p className="text-xs text-text-secondary mt-2">
                "{unlockedBadgeCelebration.description}"
              </p>
            </div>

            <button
              onClick={() => setUnlockedBadgeCelebration(null)}
              className="w-full py-3.5 bg-accent-gold text-[#0A1628] font-bold uppercase text-xs rounded-xl shadow-lg hover:bg-accent-gold/90 transition-all cursor-pointer"
            >
              Exquisite, Collect Badges
            </button>
          </div>
        </div>
      )}

      {/* PERSISTENT SIDEBAR - NAVIGATION PORTAL ON WORK DESktops */}
      <aside className="hidden md:flex w-[260px] border-r border-border-subtle p-6 flex-col justify-between bg-bg-card shrink-0">
        <div className="space-y-8">
          
          {/* Brand header title */}
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-full bg-accent-orange flex items-center justify-center text-xl font-bold font-serif shadow-lg">
              🇳🇱
            </div>
            <div>
              <h1 className="text-xl font-extrabold italic serif-font tracking-tight text-text-primary">LearnNL</h1>
              <span className="text-[9px] uppercase tracking-widest text-accent-gold font-mono">Premium Academy</span>
            </div>
          </div>

          {/* Nav pills */}
          <nav className="space-y-2">
            {[
              { id: 'home', label: 'Dashboard', icon: <Home className="w-4 h-4" /> },
              { id: 'learn', label: 'Course Path', icon: <BookOpen className="w-4 h-4" /> },
              { id: 'practice', label: 'Repetition Cards', icon: <Layers className="w-4 h-4" /> },
              { id: 'vocab', label: 'Dictionary', icon: <BookMarked className="w-4 h-4" /> },
              { id: 'profile', label: 'Profile Shelf', icon: <User className="w-4 h-4" /> }
            ].map(tab => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => { setActiveTab(tab.id as any); setShowSettings(false); }}
                  className={`w-full flex items-center gap-3.5 px-4 py-3.5 rounded-xl text-xs uppercase tracking-wider font-bold transition-all text-left cursor-pointer ${
                    active
                      ? 'bg-accent-orange text-text-primary shadow-md'
                      : 'text-text-secondary hover:text-text-primary hover:bg-bg-primary/50'
                  }`}
                >
                  {tab.icon}
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* School bottom profiles sidebar action indicators */}
        <div className="pt-4 border-t border-border-subtle space-y-3">
          
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-bg-primary border border-accent-gold/45 flex items-center justify-center text-2xl">
              {stats.avatar}
            </div>
            <div className="min-w-0 flex-1">
              <span className="font-bold serif-font text-xs text-text-primary block truncate">{stats.username}</span>
              <span className="text-[10px] text-accent-gold font-mono">Level {stats.level} Scholar</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => { setShowSettings(true); setActiveTab('home'); }}
              className="flex items-center justify-center gap-1.5 py-2 border border-border-subtle hover:border-text-secondary rounded-lg text-[10px] uppercase font-bold text-text-secondary hover:text-text-primary transition-all cursor-pointer"
            >
              <Settings className="w-3 h-3" />
              Settings
            </button>

            <button
              onClick={() => setShowConfirmReset(true)}
              className="flex items-center justify-center gap-1.5 py-2 border border-accent-red/20 hover:border-accent-red text-[10px] uppercase font-bold text-accent-red hover:bg-accent-red/5 transition-all cursor-pointer"
            >
              <LogOut className="w-3 h-3" />
              Reset
            </button>
          </div>
        </div>
      </aside>

      {/* CORE FRAME CONTAINER FOR ALL NAVIGATION FLOWS */}
      <div className="flex-1 flex flex-col min-w-0 bg-bg-primary">
        
        {/* PREMIUM MOBILE APPLICATION HEADER */}
        <header className="flex items-center justify-between px-6 py-4.5 border-b border-border-subtle bg-bg-card">
          
          <div className="flex items-center gap-2 md:hidden">
            <div className="w-8 h-8 rounded-full bg-accent-orange flex items-center justify-center font-bold text-lg font-serif">🇳🇱</div>
            <h1 className="text-xl font-bold italic serif-font tracking-tight">LearnNL</h1>
          </div>

          <div className="hidden md:flex items-center gap-3">
            <span className="text-xs uppercase font-bold tracking-widest text-text-secondary">Study Streak:</span>
            <div className="flex items-center gap-1 bg-bg-primary px-3 py-1.5 rounded-full border border-border-subtle shadow-inner">
              <span className="text-accent-orange">🔥</span>
              <span className="text-xs font-extrabold font-mono">{stats.currentStreak} Days</span>
            </div>
          </div>

          {/* Level Progress meters inside high elegant headers */}
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="text-[10px] uppercase font-bold tracking-widest text-[#D4A840] font-mono whitespace-nowrap">
                Lv {stats.level}
              </span>
              <div className="w-24 md:w-32 h-1.5 bg-bg-primary rounded-full overflow-hidden border border-border-subtle">
                <div 
                  className="h-full bg-gradient-to-r from-accent-gold to-accent-orange transition-all duration-300"
                  style={{ width: `${stats.xp % 100}%` }}
                />
              </div>
            </div>

            {/* Streak on mobile */}
            <div className="flex items-center gap-1 md:hidden bg-bg-primary px-2.5 py-1 rounded-full border border-border-subtle">
              <span className="text-sm">🔥</span>
              <span className="text-xs font-bold font-mono">{stats.currentStreak}</span>
            </div>

            {/* Sound toggle switches */}
            <button
              onClick={() => {
                const updated = { ...stats, soundEnabled: !stats.soundEnabled };
                saveStats(updated);
                showToast(updated.soundEnabled ? 'Acoustic cues enabled ✓' : 'Auditory feeds muted');
              }}
              className="w-8 h-8 rounded-full hover:bg-bg-primary border border-border-subtle hover:border-text-secondary flex items-center justify-center text-text-secondary hover:text-text-primary transition-all cursor-pointer"
            >
              {stats.soundEnabled ? <Volume2 className="w-3.5 h-3.5 text-accent-orange" /> : <VolumeX className="w-3.5 h-3.5" />}
            </button>
          </div>
        </header>

        {/* WORKROOM INTERSECTIONAL CONTENT RENDERER */}
        <section className="flex-1 p-6 md:p-8 overflow-y-auto pb-28 md:pb-8">
          
          {/* SETTINGS BOARD OVERLAY PANEL */}
          {showSettings ? (
            <div className="max-w-md mx-auto bg-bg-card border border-border-subtle p-6 rounded-2xl space-y-6">
              <h2 className="text-2xl font-bold serif-font text-text-primary flex items-center gap-2">
                ⚙️ Academy Settings Dashboard
              </h2>

              <div className="space-y-4">
                
                {/* Adjust Target goal picker */}
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-text-secondary">
                    Your Commitment (Daily Study Target)
                  </label>
                  <select
                    value={stats.dailyGoalMinutes}
                    onChange={(e) => {
                      const mins = Number(e.target.value);
                      saveStats({ ...stats, dailyGoalMinutes: mins });
                      showToast(`Pledge updated to ${mins} minutes per day.`);
                    }}
                    className="w-full bg-bg-primary border border-border-subtle rounded-xl p-3 text-sm text-text-primary focus:outline-none"
                  >
                    <option value={5}>5 min / day &mdash; Casual</option>
                    <option value={10}>10 min / day &mdash; Standard</option>
                    <option value={15}>15 min / day &mdash; Serious</option>
                    <option value={20}>20 min / day &mdash; Intense</option>
                  </select>
                </div>

                {/* Theme presets toggle */}
                <div className="flex justify-between items-center p-3.5 rounded-xl bg-bg-primary border border-border-subtle">
                  <div>
                    <span className="text-sm font-bold block text-text-primary">Light Mode Interface</span>
                    <span className="text-xs text-text-secondary">Swap theme backdrops elegantly</span>
                  </div>
                  <button
                    onClick={() => {
                      const next = stats.themeMode === 'dark' ? 'light' : 'dark';
                      saveStats({ ...stats, themeMode: next });
                      showToast(`Interface preset: ${next}`);
                    }}
                    className={`px-4 py-2 font-extrabold uppercase text-[10px] tracking-wider rounded-lg transition-all border cursor-pointer ${
                      stats.themeMode === 'light'
                        ? 'bg-accent-orange border-accent-orange text-text-primary'
                        : 'border-border-subtle text-text-secondary hover:text-text-primary'
                    }`}
                  >
                    {stats.themeMode === 'light' ? 'Light ACTIVE' : 'Dark Default'}
                  </button>
                </div>

                {/* Notifications setup */}
                <div className="flex justify-between items-center p-3.5 rounded-xl bg-bg-primary border border-border-subtle">
                  <div>
                    <span className="text-sm font-bold block text-text-primary">Daily Reminder Pushes</span>
                    <span className="text-xs text-text-secondary">Enable micro-triggers visual clues</span>
                  </div>
                  <button
                    onClick={() => {
                      const updated = { ...stats, dailyReminderEnabled: !stats.dailyReminderEnabled };
                      saveStats(updated);
                      showToast(updated.dailyReminderEnabled ? 'Daily alerts configured' : 'Alerts switched off');
                    }}
                    className={`px-3 py-1.5 text-xs font-bold uppercase rounded-lg border cursor-pointer ${
                      stats.dailyReminderEnabled ? 'bg-accent-gold text-[#0A1628] border-accent-gold' : 'border-border-subtle text-text-secondary'
                    }`}
                  >
                    {stats.dailyReminderEnabled ? 'ACTIVE' : 'OFF'}
                  </button>
                </div>

                {/* Cancel Settings */}
                <button
                  onClick={() => setShowSettings(false)}
                  className="w-full py-3 bg-bg-primary hover:bg-[#1E2D45] border border-border-subtle font-bold uppercase text-xs rounded-xl text-text-secondary hover:text-text-primary transition-all cursor-pointer"
                >
                  Exit Settings
                </button>

              </div>
            </div>
          ) : (
            <>
              {/* TAB 1: HOME DASHBOARD CLIENT */}
              {activeTab === 'home' && (
                <div className="space-y-8 animate-fade-in">
                  
                  {/* Circular and statistics grid section */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    
                    {/* Ring progress widgets */}
                    <div className="bg-bg-card border border-border-subtle p-6 rounded-2xl flex flex-col items-center text-center shadow">
                      <h3 className="text-xs uppercase tracking-widest text-text-secondary mb-6 font-bold">
                        Today's Study Pledge Goal Progress
                      </h3>

                      {/* Circular Progress Gauge */}
                      <div className="relative w-44 h-44 flex items-center justify-center">
                        <svg className="w-full h-full transform -rotate-90">
                          <circle
                            cx="88"
                            cy="88"
                            r="74"
                            stroke="#111C2E"
                            strokeWidth="11"
                            fill="transparent"
                            className="bg-opacity-50"
                          />
                          <circle
                            cx="88"
                            cy="88"
                            r="74"
                            stroke="#E8521A"
                            strokeWidth="11"
                            fill="transparent"
                            strokeDasharray={2 * Math.PI * 74}
                            strokeDashoffset={2 * Math.PI * 74 * (1 - dailyProgressPercent / 100)}
                            strokeLinecap="round"
                            className="transition-all duration-500"
                          />
                        </svg>
                        
                        {/* Text Inside ring */}
                        <div className="absolute flex flex-col items-center">
                          <span className="serif-font font-bold text-3xl text-text-primary">
                            {dailyProgressPercent}%
                          </span>
                          <span className="text-[10px] text-text-secondary uppercase tracking-wider mt-1">
                            Daily Target
                          </span>
                        </div>
                      </div>

                      <p className="text-xs text-text-secondary mt-6 px-4">
                        Perform classes, flashcards or repetition cards to fulfill your <strong className="text-accent-gold">{stats.dailyGoalMinutes * 5} XP today pledge</strong>.
                      </p>
                    </div>

                    {/* Resume / Shortcut and Tips card */}
                    <div className="flex flex-col gap-6">
                      
                      {/* Study Fact trivia container */}
                      <div className="bg-bg-card border border-border-subtle p-5 rounded-2xl flex-1 flex flex-col justify-between">
                        <div>
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-mono tracking-widest uppercase bg-accent-orange/15 text-accent-orange border border-accent-orange/30 px-2 py-0.5 rounded-full font-bold">
                              Tip #{DUTCH_TIPS[tipIndex].id}
                            </span>
                            <span className="text-[10px] text-accent-gold uppercase tracking-wider font-bold">Study Insights &bull; Tips</span>
                          </div>

                          <h3 className="font-serif font-bold italic text-lg text-text-primary mt-3.5">
                            {DUTCH_TIPS[tipIndex].title}
                          </h3>
                          <p className="text-xs text-text-secondary mt-1.5 leading-relaxed italic">
                            {DUTCH_TIPS[tipIndex].body}
                          </p>
                        </div>

                        <div className="flex items-center justify-between pt-4 mt-4 border-t border-border-subtle">
                          <span className="text-[10px] text-text-secondary">Rotate facts manually &mdash;</span>
                          <button
                            onClick={() => setTipIndex(prev => (prev + 1) % DUTCH_TIPS.length)}
                            className="px-3.5 py-1.5 rounded-lg bg-bg-primary hover:bg-[#1E2D45] text-xs font-bold text-text-secondary hover:text-text-primary transition-all flex items-center gap-1 cursor-pointer border border-border-subtle"
                          >
                            <RefreshCw className="w-3 h-3" />
                            Next Fact
                          </button>
                        </div>
                      </div>

                      {/* Continue Journey CTR block */}
                      <div className="bg-gradient-to-br from-accent-orange to-accent-gold p-6 rounded-2xl shadow-lg relative overflow-hidden flex flex-col justify-between gloss-effect">
                        <div>
                          <h3 className="text-lg font-bold serif-font text-text-primary flex items-center gap-1.5">
                            <Sparkles className="w-4 h-4 fill-text-primary" /> Ready to learn?
                          </h3>
                          <p className="text-xs opacity-90 mt-1">
                            Continue exactly right where you last pledged your metrics progress.
                          </p>
                        </div>
                        
                        <div className="flex gap-3 mt-6">
                          <button
                            id="shortcutResumeBtn"
                            onClick={resumeNextLessonShortcut}
                            className="bg-bg-primary text-text-primary text-xs font-bold py-3.5 px-6 rounded-xl hover:scale-[1.02] active:scale-[0.98] transition-transform shadow w-full cursor-pointer uppercase tracking-wider"
                          >
                            Resume Study Paths
                          </button>
                        </div>
                      </div>

                    </div>
                  </div>

                  {/* QUICK START CLINIC SHORCUTS BUTTON PANEL */}
                  <div className="bg-bg-card border border-border-subtle p-5 rounded-2xl">
                    <h3 className="text-xs uppercase tracking-widest text-[#D4A840] mb-4 font-bold">
                      Quick Practice Shortcuts Arena
                    </h3>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {[
                        { label: 'Vocabulary Deck Review', desc: '15 Spaced Repetition card stacks', icon: '🃏', tab: 'practice' },
                        { label: 'Level Path Nodes', desc: 'Vertical gaming map milestones', icon: '📚', tab: 'learn' },
                        { label: 'Woordenboek Study', desc: 'Browse and query 200+ dictionary terms', icon: '📖', tab: 'vocab' }
                      ].map((s, i) => (
                        <button
                          key={i}
                          onClick={() => { setActiveTab(s.tab as any); }}
                          className="bg-bg-primary hover:bg-[#1E2D45] border border-border-subtle p-4 rounded-xl text-left hover:border-accent-orange/40 transition-all flex items-start gap-3 cursor-pointer"
                        >
                          <span className="text-3xl">{s.icon}</span>
                          <div>
                            <span className="font-bold text-xs text-text-primary block">{s.label}</span>
                            <span className="text-[10px] text-text-secondary mt-0.5 block italic">{s.desc}</span>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* MINI WEEKLY STATS EMBED */}
                  <div className="bg-bg-card border border-border-subtle p-5 rounded-xl">
                    <h3 className="text-xs uppercase tracking-widest text-text-secondary mb-4 font-bold">
                      Your Streaks Activity (past 7 days)
                    </h3>
                    <div className="h-40">
                      <ProfileStats stats={stats} onUpdateAvatar={() => {}} onShowToast={showToast} />
                    </div>
                  </div>

                </div>
              )}

              {/* TAB 2: COURSE MAP */}
              {activeTab === 'learn' && (
                <div className="animate-fade-in">
                  <CourseMap 
                    stats={stats}
                    onSelectLesson={(lesson) => {
                      setActiveLesson(lesson);
                      showToast(`Starting Lesson: ${lesson.title}`);
                    }}
                    onShowToast={showToast}
                  />
                </div>
              )}

              {/* TAB 3: PRACTICE SPARK SPACING DECK */}
              {activeTab === 'practice' && (
                <div className="animate-fade-in">
                  <PracticeDeck 
                    bookmarkedIds={stats.bookmarkedVocab}
                    onEarnXp={(earned) => {
                      const todayStr = new Date().toISOString().split('T')[0];
                      const weeklyXpObj = { ...stats.weeklyXp };
                      weeklyXpObj[todayStr] = (weeklyXpObj[todayStr] || 0) + earned;
                      saveStats({
                        ...stats,
                        xp: stats.xp + earned,
                        weeklyXp: weeklyXpObj
                      });
                    }}
                    onShowToast={showToast}
                  />
                </div>
              )}

              {/* TAB 4: VOCABULARY DICTIONARY DIALOG */}
              {activeTab === 'vocab' && (
                <div className="animate-fade-in">
                  <VocabBank 
                    bookmarkedIds={stats.bookmarkedVocab}
                    onToggleBookmark={handleToggleBookmark}
                    onShowToast={showToast}
                  />
                </div>
              )}

              {/* TAB 5: PROFILE STATS BADGES PORTAL */}
              {activeTab === 'profile' && (
                <div className="animate-fade-in">
                  <ProfileStats 
                    stats={stats}
                    onUpdateAvatar={(emoji) => {
                      saveStats({ ...stats, avatar: emoji });
                    }}
                    onShowToast={showToast}
                  />
                </div>
              )}
            </>
          )}

        </section>

        {/* PERSISTENT ELEGANT TAB ACTION BAR FOR MOBILE SCREEN SIZES */}
        <nav className="fixed bottom-0 inset-x-0 h-20 border-t border-border-subtle bg-bg-card/95 backdrop-blur flex items-center justify-around px-2 z-30 md:hidden">
          {[
            { id: 'home', label: 'Home', icon: '🏠' },
            { id: 'learn', label: 'Learn', icon: '📚' },
            { id: 'practice', label: 'Cards', icon: '🃏' },
            { id: 'vocab', label: 'Vocab', icon: '📖' },
            { id: 'profile', label: 'Profile', icon: '👤' }
          ].map(tab => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => { setActiveTab(tab.id as any); setShowSettings(false); }}
                className={`flex flex-col items-center justify-center gap-1 py-1 w-14 rounded-xl transition-all cursor-pointer ${
                  active ? 'text-accent-orange scale-105 font-extrabold' : 'text-text-secondary opacity-65 hover:opacity-100'
                }`}
              >
                <span className="text-xl leading-none">{tab.icon}</span>
                <span className="text-[9px] uppercase tracking-wide font-bold">{tab.label}</span>
              </button>
            );
          })}
        </nav>

      </div>

      {/* CONFIRM PROGRESS RESET DIALOG MODAL LAYOVER */}
      {showConfirmReset && (
        <div className="fixed inset-0 bg-[#000]/80 flex items-center justify-center p-4 z-55 animate-fade-in">
          <div className="bg-bg-elevated border-2 border-accent-red max-w-sm w-full p-6 rounded-2xl shadow-3xl text-center space-y-6">
            <div className="w-12 h-12 rounded-full bg-accent-red/10 border border-accent-red flex items-center justify-center text-accent-red text-2xl mx-auto animate-pulse">
              ⚠️
            </div>

            <div>
              <h3 className="text-lg serif-font font-bold text-text-primary">Confirm Progress Erasion?</h3>
              <p className="text-xs text-text-secondary mt-1 max-w-xs mx-auto leading-relaxed">
                This reset operation is irreversible. All accumulated XP levels, completed lessons logs, bookmarks, and badges shelf accomplishments will be deleted permanently.
              </p>
            </div>

            <div className="flex gap-2.5">
              <button
                onClick={() => handleFullReset()}
                className="flex-1 py-3 bg-accent-red hover:bg-accent-red/90 text-text-primary text-xs font-bold uppercase rounded-xl transition-all cursor-pointer"
              >
                Reset Database
              </button>
              <button
                onClick={() => setShowConfirmReset(false)}
                className="flex-1 py-3 bg-bg-primary hover:bg-[#1E2D45] border border-border-subtle text-text-secondary hover:text-text-primary text-xs font-bold uppercase rounded-xl transition-all cursor-pointer"
              >
                Cancel Action
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
