import { useState, useMemo } from 'react';
import { COURSE_LEVELS_DATA } from '../data/curriculum';
import { CourseLevel, Lesson, UserStats, Unit } from '../types';
import { Check, Lock, Play, Layers, Timer, Bookmark } from 'lucide-react';

interface CourseMapProps {
  stats: UserStats;
  onSelectLesson: (lesson: Lesson) => void;
  onShowToast: (msg: string) => void;
}

export default function CourseMap({ stats, onSelectLesson, onShowToast }: CourseMapProps) {
  const [selectedCefr, setSelectedCefr] = useState<'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2'>('A1');
  const [previewLesson, setPreviewLesson] = useState<Lesson | null>(null);
  const [previewUnitNumber, setPreviewUnitNumber] = useState<number>(1);

  // Active CEFR Level structure
  const activeLevel = useMemo(() => {
    return COURSE_LEVELS_DATA.find(c => c.id === selectedCefr) || COURSE_LEVELS_DATA[0];
  }, [selectedCefr]);

  // Determine lesson state helper
  const getLessonState = (lessonId: string): 'completed' | 'available' | 'locked' => {
    if (stats.lessonsCompleted.includes(lessonId)) {
      return 'completed';
    }

    // Let's gather all lessons sequentially to check unlock chains.
    // If it's the very first lesson of the app (a1_u1_l1), it's available!
    if (lessonId === 'a1_u1_l1') return 'available';

    // Collect all lesson ids in a single sequential index across all CEFR tracks
    const allLessons: string[] = [];
    COURSE_LEVELS_DATA.forEach(lvl => {
      lvl.units.forEach(u => {
        u.lessons.forEach(l => {
          allLessons.push(l.id);
        });
      });
    });

    const index = allLessons.indexOf(lessonId);
    if (index === -1) return 'locked';

    // The immediately preceding lesson must be completed
    const prevLessonId = allLessons[index - 1];
    if (stats.lessonsCompleted.includes(prevLessonId)) {
      return 'available';
    }

    return 'locked';
  };

  const handleLessonNodeClick = (lesson: Lesson, unitNum: number, state: 'completed' | 'available' | 'locked') => {
    if (state === 'locked') {
      onShowToast('This level course segment is locked! Complete preceding lesson targets.');
      return;
    }
    setPreviewLesson(lesson);
    setPreviewUnitNumber(unitNum);
  };

  return (
    <div id="courseMapSection" className="space-y-6">
      
      {/* CEFR Level Track Slider */}
      <div className="bg-bg-card border border-border-subtle p-4 rounded-xl flex items-center justify-between gap-4 overflow-x-auto">
        <span className="text-xs uppercase font-bold tracking-widest text-text-secondary whitespace-nowrap hidden md:block">
          Select Track:
        </span>
        <div className="flex gap-2">
          {(['A1', 'A2', 'B1', 'B2', 'C1', 'C2'] as const).map(track => (
            <button
              key={track}
              onClick={() => setSelectedCefr(track)}
              className={`px-4.5 py-2 rounded-xl text-xs font-bold transition-all uppercase cursor-pointer ${
                selectedCefr === track
                  ? 'bg-accent-orange text-text-primary shadow-[0_0_10px_rgba(232,82,26,0.25)]'
                  : 'bg-bg-primary text-text-secondary hover:text-text-primary border border-border-subtle'
              }`}
            >
              {track}
            </button>
          ))}
        </div>
      </div>

      {/* Description Header Banner */}
      <div className="bg-gradient-to-br from-bg-card to-bg-primary border border-border-subtle p-5 rounded-2xl">
        <span className="text-[10px] font-mono tracking-widest uppercase bg-accent-gold/10 text-accent-gold border border-accent-gold/20 px-2.5 py-1 rounded-full">
          Standard CEFR track
        </span>
        <h2 className="text-2xl font-bold serif-font text-text-primary mt-3">
          {activeLevel.name}
        </h2>
        <p className="text-xs text-text-secondary mt-1 max-w-lg leading-relaxed">
          {activeLevel.description}
        </p>
      </div>

      {/* vertical scrollable path map */}
      <div className="relative flex flex-col items-center py-6">
        
        {/* Draw central connectors line path */}
        <div className="absolute top-0 bottom-0 w-1.5 node-line opacity-25 left-[50%] -translate-x-[50%]" />

        <div className="w-full space-y-16 relative z-10">
          {activeLevel.units.map(unit => {
            return (
              <div key={unit.id} className="space-y-8">
                
                {/* Unit separator Banner */}
                <div className="max-w-md mx-auto bg-bg-card border border-border-subtle p-5 rounded-2xl text-center relative shadow-lg">
                  <div className="absolute -top-3 left-[50%] -translate-x-1/2 bg-accent-orange text-[9px] font-bold tracking-widest uppercase px-3 py-1 rounded-full">
                    UNIT {unit.unitNumber}
                  </div>
                  <h3 className="text-lg font-bold serif-font text-text-primary pt-2">
                    {unit.title}
                  </h3>
                  <p className="text-xs text-text-secondary mt-1">
                    {unit.description}
                  </p>
                </div>

                {/* Vertical road mapping lessons */}
                <div className="flex flex-col items-center gap-12 relative">
                  {unit.lessons.map((lesson, idx) => {
                    const state = getLessonState(lesson.id);
                    // Zig-zag off-center calculation for pure gaming visual delight
                    const offsetClass = idx % 2 === 0 ? 'translate-x--4' : 'translate-x-4';

                    return (
                      <div 
                        key={lesson.id} 
                        className={`flex flex-col items-center justify-center relative md:${offsetClass} group`}
                      >
                        
                        {/* Node bubble representation */}
                        <button
                          onClick={() => handleLessonNodeClick(lesson, unit.unitNumber, state)}
                          className={`w-20 h-20 rounded-full border-4 flex items-center justify-center relative shadow-lg cursor-pointer transform hover:scale-105 transition-all ${
                            state === 'completed'
                              ? 'border-accent-gold bg-bg-card text-accent-gold shadow-[0_0_15px_rgba(212,168,64,0.35)]'
                              : state === 'available'
                              ? 'border-accent-orange bg-bg-primary text-accent-orange animate-pulse-glow hover:border-accent-gold'
                              : 'border-border-subtle bg-bg-card text-text-secondary grayscale opacity-65 cursor-not-allowed'
                          }`}
                        >
                          {state === 'completed' ? (
                            <Check className="w-8 h-8 stroke-[3]" />
                          ) : state === 'available' ? (
                            <Play className="w-7 h-7 fill-accent-orange ml-1 text-accent-orange" />
                          ) : (
                            <Lock className="w-5 h-5" />
                          )}

                          {state === 'available' && (
                            <span className="absolute -top-2 right-[-10px] bg-accent-orange text-[8px] font-bold tracking-wide uppercase px-1.5 py-0.5 rounded-full text-text-primary">
                              Next
                            </span>
                          )}
                        </button>

                        {/* Node Label titles */}
                        <span className={`mt-3 font-semibold text-xs py-1 px-3.5 rounded-full bg-bg-card border text-center max-w-[140px] truncate ${
                          state === 'locked' ? 'border-border-subtle text-text-secondary' : 'border-border-subtle text-text-primary'
                        }`}>
                          {lesson.title}
                        </span>
                      </div>
                    );
                  })}
                </div>

              </div>
            );
          })}
        </div>
      </div>

      {/* Lesson PREVIEW Interactive Drawer popup */}
      {previewLesson && (
        <div className="fixed inset-0 bg-[#000]/75 flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-bg-elevated border border-border-subtle max-w-sm w-full p-6 rounded-2xl shadow-3xl text-center space-y-6 scale-95 transition-transform duration-300">
            <div>
              <span className="text-[10px] tracking-widest bg-accent-orange/10 text-accent-orange font-bold uppercase py-1 px-3 border border-accent-orange/20 rounded-full">
                Unit {previewUnitNumber} Preview
              </span>
              <h3 className="text-2xl font-bold serif-font text-text-primary mt-4">
                {previewLesson.title}
              </h3>
              <p className="text-xs text-text-secondary mt-1 leading-relaxed">
                {previewLesson.description}
              </p>
            </div>

            {/* Metrics cards */}
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-bg-primary rounded-xl p-3 border border-border-subtle">
                <Timer className="w-4 h-4 text-accent-orange mx-auto mb-1" />
                <span className="text-[10px] text-text-secondary block uppercase">Duration</span>
                <strong className="text-sm font-bold text-text-primary">{previewLesson.timeEstimate}</strong>
              </div>
              <div className="bg-bg-primary rounded-xl p-3 border border-border-subtle">
                <Layers className="w-4 h-4 text-accent-gold mx-auto mb-1" />
                <span className="text-[10px] text-text-secondary block uppercase">XP Reward</span>
                <strong className="text-sm font-bold text-accent-gold">+{previewLesson.xpReward} XP</strong>
              </div>
            </div>

            {/* Actions button */}
            <div className="space-y-2">
              <button
                id="startActionLessonBtn"
                onClick={() => {
                  onSelectLesson(previewLesson);
                  setPreviewLesson(null);
                }}
                className="w-full py-3.5 bg-accent-orange text-text-primary font-bold uppercase text-xs rounded-xl tracking-wider hover:bg-accent-orange/90 transition-all cursor-pointer shadow-lg"
              >
                Start Lesson Now
              </button>
              <button
                onClick={() => setPreviewLesson(null)}
                className="w-full py-3 bg-transparent text-text-secondary text-xs uppercase font-bold hover:text-text-primary transition-all cursor-pointer"
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
