import { useState } from 'react';
import { UserStats, Achievement } from '../types';
import { ACHIEVEMENT_DEFINITIONS } from '../data/curriculum';
import WeeklyChart from './WeeklyChart';
import { Award, ShieldAlert, AwardIcon, Calendar, CheckSquare, Zap, Library, Target } from 'lucide-react';

interface ProfileStatsProps {
  stats: UserStats;
  onUpdateAvatar: (emoji: string) => void;
  onShowToast: (msg: string) => void;
}

const AVATARS = ['🧔', '👩', '🦁', '🚲', '🧀', '🌷', '🏰', '🦉', '🎨', '💼'];

export default function ProfileStats({ stats, onUpdateAvatar, onShowToast }: ProfileStatsProps) {
  const [isEditingAvatar, setIsEditingAvatar] = useState(false);

  // Map unlocked badges
  const badgesList = ACHIEVEMENT_DEFINITIONS.map(def => {
    const isUnlocked = stats.unlockedAchievements.includes(def.id);
    return {
      ...def,
      unlocked: isUnlocked
    };
  });

  // Calculate some fun contextual items
  const accuracyRate = stats.lessonsCompleted.length > 0
    ? Math.min(100, Math.max(78, 100 - (stats.lessonsCompleted.length * 1.5)))
    : 100;

  return (
    <div id="profileStatsModule" className="space-y-6">
      
      {/* Profile Header Block */}
      <div className="bg-bg-card border border-border-subtle p-6 rounded-2xl relative overflow-hidden">
        
        {/* Shimmer background banner */}
        <div className="absolute top-0 inset-x-0 h-4 bg-gradient-to-r from-accent-orange/40 via-accent-gold/40 to-accent-blue/40" />
        
        <div className="flex flex-col sm:flex-row items-center gap-6 pt-4 text-center sm:text-left">
          
          {/* Main profile avatar */}
          <div className="relative group">
            <div 
              onClick={() => setIsEditingAvatar(prev => !prev)}
              className="w-20 h-20 rounded-full bg-bg-elevated border-2 border-accent-gold flex items-center justify-center text-4xl shadow-xl cursor-pointer hover:scale-105 active:scale-95 transition-all"
            >
              {stats.avatar}
            </div>
            <button
              onClick={() => setIsEditingAvatar(prev => !prev)}
              className="absolute -bottom-1 -right-1 bg-accent-orange text-[9px] px-1.5 py-0.5 rounded-full font-bold text-text-primary uppercase border border-bg-card"
            >
              Edit
            </button>
          </div>

          <div className="flex-1 space-y-1">
            <h2 className="text-2xl font-bold serif-font text-text-primary flex items-center justify-center sm:justify-start gap-2">
              {stats.username}
              <span className="text-xs bg-accent-gold/20 text-accent-gold border border-accent-gold/30 px-2 py-0.5 rounded-full uppercase tracking-wider font-bold">
                Level {stats.level}
              </span>
            </h2>
            <p className="text-xs text-text-secondary flex items-center justify-center sm:justify-start gap-1">
              <Calendar className="w-3 h-3" /> Joined Academy: {stats.joinedDate}
            </p>
            <p className="text-xs text-text-secondary">
              Dutch Study Focus: <strong className="text-accent-orange font-semibold">{stats.goal}</strong> &mdash; Daily Pledge: {stats.dailyGoalMinutes} min
            </p>
          </div>
        </div>

        {/* Change Avatar Picker overlays */}
        {isEditingAvatar && (
          <div className="mt-5 p-4 bg-bg-primary rounded-xl border border-border-subtle animate-fade-in">
            <p className="text-xs text-text-secondary uppercase font-bold tracking-wider mb-3">
              Select your custom academy profile seal
            </p>
            <div className="flex flex-wrap gap-2 justify-center">
              {AVATARS.map(item => (
                <button
                  key={item}
                  onClick={() => {
                    onUpdateAvatar(item);
                    setIsEditingAvatar(false);
                    onShowToast(`Profile badge updated to ${item}`);
                  }}
                  className={`w-11 h-11 rounded-full flex items-center justify-center text-2.5xl border hover:scale-110 active:scale-95 transition-all cursor-pointer ${
                    stats.avatar === item
                      ? 'border-accent-gold bg-accent-gold/10'
                      : 'border-border-subtle hover:border-text-secondary/50 bg-bg-card'
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Quantitative Stats Dashboard Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Experience', value: `${stats.xp} XP`, icon: <Award className="text-accent-gold" /> },
          { label: 'Completed Lessons', value: stats.lessonsCompleted.length, icon: <CheckSquare className="text-accent-green" /> },
          { label: 'Current Streak', value: `${stats.currentStreak} 🔥`, icon: <Zap className="text-accent-orange" /> },
          { label: 'Accuracy Rating', value: `${accuracyRate}%`, icon: <Target className="text-accent-blue" /> }
        ].map((item, idx) => (
          <div key={idx} className="bg-bg-card border border-border-subtle p-4 rounded-xl flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-bg-primary flex items-center justify-center text-xl">
              {item.icon}
            </div>
            <div>
              <span className="text-[10px] text-text-secondary uppercase tracking-wider block font-medium">
                {item.label}
              </span>
              <strong className="text-lg font-bold text-text-primary mt-0.5 block">
                {item.value}
              </strong>
            </div>
          </div>
        ))}
      </div>

      {/* Grid of Weekly Performance Chart */}
      <div className="bg-bg-card border border-border-subtle p-5 rounded-xl">
        <h3 className="text-xs uppercase tracking-widest text-text-secondary mb-4 font-bold">
          Weekly XP Activity (Canvas)
        </h3>
        <div className="h-44 w-full">
          <WeeklyChart weeklyXp={stats.weeklyXp} />
        </div>
      </div>

      {/* Achievements Badal Shelf */}
      <div className="bg-bg-card border border-border-subtle p-5 rounded-2xl">
        <h3 className="text-sm uppercase tracking-widest text-[#FAF8F2] mb-4 font-bold flex items-center gap-2">
          🏅 Academy Badges Shelf
          <span className="text-xs font-normal text-text-secondary lowercase">
            ({stats.unlockedAchievements.length} of {ACHIEVEMENT_DEFINITIONS.length} unlocked)
          </span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {badgesList.map(b => (
            <div 
              key={b.id}
              className={`p-3.5 rounded-xl border flex gap-3 items-center transition-all ${
                b.unlocked
                  ? 'bg-bg-elevated border-accent-gold/40 shadow-[0_0_12px_rgba(212,168,64,0.12)]'
                  : 'bg-bg-primary/50 border-border-subtle grayscale opacity-45'
              }`}
            >
              {/* Badge visual indicator */}
              <div className={`w-12 h-12 rounded-full flex items-center justify-center text-3xl border ${
                b.unlocked 
                  ? 'bg-accent-gold/10 border-accent-gold' 
                  : 'bg-border-subtle border-border-subtle'
              }`}>
                {b.icon}
              </div>

              <div className="flex-1 min-w-0">
                <span className="font-bold text-xs font-serif block text-text-primary truncated">
                  {b.title}
                </span>
                <p className="text-[10px] text-text-secondary leading-snug truncate">
                  {b.description}
                </p>
                <span className="text-[9px] text-accent-orange font-bold font-mono mt-1 block">
                  {b.unlocked ? 'Unlocked ✓' : 'LOCKED'}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
