import { useState, useEffect, useRef } from 'react';
import { Lesson, Exercise, UserStats } from '../types';
import { Heart, CheckCircle, AlertTriangle, ArrowRight, Award, Flame, RefreshCw, Volume2 } from 'lucide-react';

interface LessonEngineProps {
  lesson: Lesson;
  onFinish: (xpEarned: number, correctRate: number, livesRemainder: number) => void;
  onCancel: () => void;
  onShowToast: (msg: string) => void;
}

export default function LessonEngine({ lesson, onFinish, onCancel, onShowToast }: LessonEngineProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [hearts, setHearts] = useState(3);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  
  // Word bank state
  const [scrambledTiles, setScrambledTiles] = useState<string[]>([]);
  const [wordBankSelected, setWordBankSelected] = useState<string[]>([]);
  
  // Translation typed state
  const [typedAnswer, setTypedAnswer] = useState('');

  // Flashcard flip states
  const [flashCardFlipped, setFlashCardFlipped] = useState(false);

  // Correction feedback parameters
  const [hasChecked, setHasChecked] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [shakeActive, setShakeActive] = useState(false);
  const [successXpAnimate, setSuccessXpAnimate] = useState(false);

  // Complete Screen & Canvas Confetti
  const [isCompleted, setIsCompleted] = useState(false);
  const confettiCanvasRef = useRef<HTMLCanvasElement>(null);
  const animationFrameRef = useRef<number | null>(null);

  // Setup exercises
  useEffect(() => {
    if (lesson?.exercises) {
      setExercises(lesson.exercises);
      setCurrentStep(0);
      setHearts(3);
      setIsCompleted(false);
      resetActiveStates(lesson.exercises[0]);
    }
  }, [lesson]);

  const activeExercise = exercises[currentStep];

  // Prepare and clear states per exercise type
  const resetActiveStates = (ex: Exercise) => {
    setSelectedOption(null);
    setTypedAnswer('');
    setWordBankSelected([]);
    setFlashCardFlipped(false);
    setHasChecked(false);
    setIsCorrect(false);
    setShakeActive(false);
    setSuccessXpAnimate(false);

    if (ex?.type === 'WORD_BANK' && ex.wordBankTiles) {
      // Create random shuffle copy
      setScrambledTiles([...ex.wordBankTiles]);
    }
  };

  const handleSpeaker = (text: string) => {
    if (!('speechSynthesis' in window)) {
      onShowToast('Text to Speech is un-enabled.');
      return;
    }
    const clean = text.replace(/[^a-zA-Z\s]/g, '');
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(clean);
    utterance.lang = 'nl-NL';
    utterance.rate = 0.8;
    window.speechSynthesis.speak(utterance);
  };

  // Word bank interaction builders
  const handleSelectTile = (tile: string, idx: number) => {
    if (hasChecked) return;
    setWordBankSelected(prev => [...prev, tile]);
    setScrambledTiles(prev => prev.filter((_, i) => i !== idx));
  };

  const handleRemoveTile = (tile: string, idx: number) => {
    if (hasChecked) return;
    setScrambledTiles(prev => [...prev, tile]);
    setWordBankSelected(prev => prev.filter((_, i) => i !== idx));
  };

  // Validation algorithms
  const handleCheckAnswer = () => {
    if (!activeExercise) return;

    let userAns = '';
    
    if (activeExercise.type === 'MULTIPLE_CHOICE' || activeExercise.type === 'LISTENING') {
      if (!selectedOption) {
        onShowToast('Please select an option before verification.');
        return;
      }
      userAns = selectedOption;
    } else if (activeExercise.type === 'TRANSLATION') {
      if (!typedAnswer.trim()) {
        onShowToast('Please write a translation first.');
        return;
      }
      userAns = typedAnswer.toLowerCase().trim();
    } else if (activeExercise.type === 'WORD_BANK') {
      if (wordBankSelected.length === 0) {
        onShowToast('Select tiles to build the Dutch sentence.');
        return;
      }
      userAns = wordBankSelected.join(' ');
    } else if (activeExercise.type === 'FLASHCARD') {
      // Flashcard gives automatic correct once flipped and acknowledged
      userAns = activeExercise.correctAnswer;
    }

    const checkCorrect = 
      userAns === activeExercise.correctAnswer ||
      (activeExercise.type === 'TRANSLATION' && 
       activeExercise.correctAnswer.toLowerCase().split(',').some(ans => ans.trim() === userAns));

    setIsCorrect(checkCorrect);
    setHasChecked(true);

    if (checkCorrect) {
      setIsCorrect(true);
      setSuccessXpAnimate(true);
    } else {
      setIsCorrect(false);
      setShakeActive(true);
      setHearts(prev => Math.max(0, prev - 1));
      setTimeout(() => setShakeActive(false), 500);
    }
  };

  const handleNextStep = () => {
    if (hearts <= 0) {
      // Out of lives!
      onFinish(0, 0, 0);
      return;
    }

    if (currentStep < exercises.length - 1) {
      const nextIdx = currentStep + 1;
      setCurrentStep(nextIdx);
      resetActiveStates(exercises[nextIdx]);
    } else {
      // Completed last exercise! Trigger summary state with confetti
      setIsCompleted(true);
      triggerConfetti();
    }
  };

  // Raw HTML5 Canvas Confetti animation
  const triggerConfetti = () => {
    setTimeout(() => {
      const canvas = confettiCanvasRef.current;
      if (!canvas) return;
      
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;

      interface Particle {
        x: number;
        y: number;
        color: string;
        r: number;
        d: number;
        tilt: number;
        tiltAngle: number;
        yVel: number;
        xVel: number;
      }

      const colors = ['#E8521A', '#D4A840', '#4CAF82', '#5B9BD5', '#FAF8F2'];
      const particles: Particle[] = [];

      for (let i = 0; i < 120; i++) {
        particles.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height - canvas.height,
          color: colors[Math.floor(Math.random() * colors.length)],
          r: Math.random() * 4 + 6,
          d: Math.random() * canvas.height,
          tilt: Math.random() * 12 - 6,
          tiltAngle: Math.random() * 3.14,
          yVel: Math.random() * 3 + 3,
          xVel: Math.random() * 4 - 2
        });
      }

      const drawConfetti = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        particles.forEach(p => {
          ctx.beginPath();
          ctx.lineWidth = p.r;
          ctx.strokeStyle = p.color;
          ctx.moveTo(p.x + p.tilt + p.r / 2, p.y);
          ctx.lineTo(p.x + p.tilt, p.y + p.tilt + p.r / 2);
          ctx.stroke();

          // Physics updates
          p.y += p.yVel;
          p.x += p.xVel;
          p.tiltAngle += 0.1;
          p.tilt = Math.sin(p.tiltAngle) * 8;

          if (p.y > canvas.height) {
            p.y = -10;
            p.x = Math.random() * canvas.width;
          }
        });

        animationFrameRef.current = requestAnimationFrame(drawConfetti);
      };

      drawConfetti();
    }, 100);
  };

  useEffect(() => {
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, []);

  const totalSteps = exercises.length;
  const percentProgress = totalSteps > 0 ? ((currentStep) / totalSteps) * 100 : 0;

  // Render game screens
  if (isCompleted) {
    const rate = Math.round((hearts / 3) * 100);
    return (
      <div className="fixed inset-0 bg-bg-primary text-text-primary flex flex-col justify-center items-center z-55 p-6 relative overflow-hidden">
        <canvas ref={confettiCanvasRef} className="absolute inset-0 pointer-events-none z-10" />

        <div className="w-full max-w-md bg-bg-card border border-border-subtle p-8 rounded-2xl text-center space-y-6 z-20 shadow-3xl">
          <div className="w-20 h-20 rounded-full bg-accent-gold/15 flex items-center justify-center text-4xl mx-auto border border-accent-gold/40 shadow-xl">
            🏆
          </div>

          <div>
            <span className="text-xs uppercase tracking-widest text-accent-gold font-mono block">Academics complete</span>
            <h2 className="text-3xl font-bold serif-font text-text-primary mt-1">Excellent Effort!</h2>
            <p className="text-xs text-text-secondary mt-1">
              You finished the course module: <strong className="text-accent-orange font-semibold">{lesson.title}</strong>
            </p>
          </div>

          {/* Core metrics recap grid */}
          <div className="grid grid-cols-2 gap-3 pt-3">
            <div className="bg-bg-primary rounded-xl p-4 border border-border-subtle">
              <Award className="w-5 h-5 text-accent-gold mx-auto mb-1" />
              <span className="text-[10px] text-text-secondary block uppercase font-mono">XP Earned</span>
              <strong className="text-lg font-bold text-accent-gold">+{lesson.xpReward} XP</strong>
            </div>

            <div className="bg-bg-primary rounded-xl p-4 border border-border-subtle">
              <Flame className="w-5 h-5 text-accent-orange mx-auto mb-1" />
              <span className="text-[10px] text-text-secondary block uppercase font-mono">Accuracy</span>
              <strong className="text-lg font-bold text-text-primary">{rate}%</strong>
            </div>
          </div>

          <p className="text-xs text-text-secondary px-4 leading-relaxed">
            Your daily Dutch study sequence is saved safely to local credentials. Let's maintain this momentum.
          </p>

          <button
            onClick={() => onFinish(lesson.xpReward, rate, hearts)}
            className="w-full py-4 bg-accent-orange text-text-primary text-xs font-bold uppercase tracking-wider rounded-xl cursor-pointer hover:bg-accent-orange/90 shadow-[0_4px_15px_rgba(232,82,26,0.3)] transition-all"
          >
            Continue Learning
          </button>
        </div>
      </div>
    );
  }

  return (
    <div id="exerciseSessionModule" className="fixed inset-0 bg-bg-primary text-text-primary flex flex-col z-40">
      
      {/* EXERCISE ACTION SESSION HEADER */}
      <header className="flex items-center justify-between px-6 py-4 border-b border-border-subtle bg-bg-card">
        <button 
          onClick={onCancel}
          className="text-xs font-bold uppercase hover:text-accent-orange transition-all cursor-pointer"
        >
          ✕ Quit Lesson
        </button>

        {/* Dynamic lesson Progress meter */}
        <div className="flex-1 max-w-sm mx-8">
          <div className="h-2 bg-bg-primary rounded-full overflow-hidden border border-border-subtle">
            <div 
              className="h-full bg-gradient-to-r from-accent-orange to-accent-gold duration-300 transition-all"
              style={{ width: `${percentProgress}%` }}
            />
          </div>
        </div>

        {/* Dynamic heart lives counter with breaking shake animation */}
        <div className="flex items-center gap-1.5 text-accent-red">
          {[...Array(3)].map((_, i) => (
            <Heart 
              key={i} 
              className={`w-5 h-5 transition-all ${
                i < hearts ? 'fill-accent-red animate-pulse' : 'text-border-subtle opacity-20'
              }`} 
            />
          ))}
          <span className="text-xs font-bold font-mono ml-1">({hearts} life remnant)</span>
        </div>
      </header>

      {/* ACTIVES EXERCISES PORTAL WORKPLACE */}
      <main className="flex-1 flex flex-col justify-center items-center p-6 relative">
        {activeExercise ? (
          <div className={`w-full max-w-md space-y-6 ${shakeActive ? 'animate-shake' : ''}`}>
            
            {/* Header / Type Badge */}
            <div className="text-center">
              <span className="text-[10px] uppercase font-mono tracking-widest text-accent-gold bg-accent-gold/5 px-3 py-1 border border-accent-gold/20 rounded-full">
                Type: {activeExercise.type.replace('_', ' ')}
              </span>
              <h3 className="text-xl serif-font font-bold text-text-primary mt-3">
                {activeExercise.questionText}
              </h3>
              {activeExercise.targetPhonetic && (
                <span className="text-xs text-accent-gold font-mono block mt-1 hover:underline cursor-pointer" onClick={() => handleSpeaker(activeExercise.correctAnswer)}>
                  Phonetic drill clue: {activeExercise.targetPhonetic} 🔊
                </span>
              )}
            </div>

            {/* Float +10 XP floating animation alerts of success */}
            {successXpAnimate && (
              <div className="absolute top-10 left-[50%] -translate-x-1/2 bg-accent-green text-text-primary text-xs font-bold px-3 py-1.5 rounded-full animate-bounce shadow-lg">
                +10 XP Correct!
              </div>
            )}

            {/* Type Specific Exercise interfaces */}
            
            {/* TYPE A: Translation Challenge */}
            {activeExercise.type === 'TRANSLATION' && (
              <div className="space-y-3">
                <input
                  type="text"
                  placeholder="Type English Translation..."
                  value={typedAnswer}
                  onChange={e => setTypedAnswer(e.target.value)}
                  disabled={hasChecked}
                  className="w-full bg-bg-card border border-border-subtle rounded-xl p-4.5 text-center text-sm text-text-primary placeholder:text-text-secondary/40 focus:outline-none focus:border-accent-orange bg-opacity-80"
                />
              </div>
            )}

            {/* TYPE B / E: Multiple Choice or Listening phonetics selection */}
            {(activeExercise.type === 'MULTIPLE_CHOICE' || activeExercise.type === 'LISTENING') && activeExercise.options && (
              <div className="grid grid-cols-1 gap-3">
                {activeExercise.options.map(item => {
                  const isSelected = selectedOption === item;
                  const isThisCorrect = item === activeExercise.correctAnswer;
                  
                  // Color codes
                  let btnColor = 'border-border-subtle bg-bg-card text-text-secondary hover:text-text-primary';
                  if (isSelected && !hasChecked) {
                    btnColor = 'border-accent-orange bg-accent-orange/5 text-text-primary scale-[1.01]';
                  } else if (hasChecked) {
                    if (isThisCorrect) {
                      btnColor = 'border-accent-green bg-accent-green/10 text-text-primary translate-y-[-2px] shadow-md';
                    } else if (isSelected) {
                      btnColor = 'border-accent-red bg-accent-red/10 text-accent-red';
                    } else {
                      btnColor = 'border-border-subtle bg-bg-card text-text-secondary grayscale opacity-30';
                    }
                  }

                  return (
                    <button
                      key={item}
                      onClick={() => !hasChecked && setSelectedOption(item)}
                      disabled={hasChecked}
                      className={`w-full p-4 text-left font-medium text-sm rounded-xl border flex justify-between items-center transition-all cursor-pointer ${btnColor}`}
                    >
                      <span>{item}</span>
                      {activeExercise.type === 'LISTENING' && (
                        <Volume2 className="w-4 h-4 text-accent-gold" onClick={(e) => { e.stopPropagation(); handleSpeaker(item); }} />
                      )}
                    </button>
                  );
                })}
              </div>
            )}

            {/* TYPE C: Scrambled Word Cards tiles build */}
            {activeExercise.type === 'WORD_BANK' && (
              <div className="space-y-6">
                
                {/* Assembling sentence tray fields */}
                <div className="min-h-[70px] p-4 bg-bg-card border border-border-subtle border-dashed rounded-xl flex flex-wrap gap-2 items-center justify-center">
                  {wordBankSelected.map((tile, idx) => (
                    <button
                      key={`${tile}-${idx}`}
                      onClick={() => handleRemoveTile(tile, idx)}
                      className="bg-accent-orange text-text-primary font-bold px-3 py-1.5 rounded-lg text-xs shadow hover:bg-accent-orange/80 cursor-pointer transition-all"
                    >
                      {tile}
                    </button>
                  ))}
                  {wordBankSelected.length === 0 && (
                    <span className="text-xs text-text-secondary italic">Tap tiles below to order translation</span>
                  )}
                </div>

                {/* Scrambled word bank reservoir */}
                <div className="flex flex-wrap gap-2 justify-center pt-3 border-t border-border-subtle">
                  {scrambledTiles.map((tile, idx) => (
                    <button
                      key={`${tile}-${idx}`}
                      onClick={() => handleSelectTile(tile, idx)}
                      className="bg-bg-elevated border border-border-subtle hover:border-text-secondary text-text-primary px-3 py-2 rounded-lg text-xs font-semibold cursor-pointer active:scale-95 transition-all"
                    >
                      {tile}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* TYPE D: Spaced flashcard flipping quiz */}
            {activeExercise.type === 'FLASHCARD' && (
              <div className="perspective-1000 h-64 w-full relative">
                <div 
                  onClick={() => setFlashCardFlipped(prev => !prev)}
                  className={`w-full h-full duration-500 preserve-3d relative transition-transform ${
                    flashCardFlipped ? 'rotate-y-180' : ''
                  }`}
                >
                  
                  {/* Front card panel */}
                  <div className="absolute inset-0 bg-bg-card border border-border-subtle rounded-xl flex flex-col justify-center items-center p-6 backface-hidden shadow-lg cursor-pointer">
                    <span className="text-[10px] text-text-secondary uppercase font-mono tracking-widest block mb-4">Click to Flip</span>
                    <h4 className="text-3xl font-bold serif-font text-text-primary">{activeExercise.questionText}</h4>
                  </div>

                  {/* Back card info panel */}
                  <div className="absolute inset-0 bg-bg-elevated border-2 border-accent-gold/50 rounded-xl flex flex-col justify-center items-center p-6 backface-hidden rotate-y-180 shadow-2xl cursor-pointer">
                    <span className="text-[10px] text-accent-gold tracking-widest uppercase mb-4 font-mono">English Translation</span>
                    <h4 className="text-2xl font-bold serif-font text--FAF8F2 mb-2 italic">"{activeExercise.englishPhrase}"</h4>
                    <p className="text-xs text-text-secondary font-mono">[{activeExercise.targetPhonetic}]</p>
                  </div>

                </div>
              </div>
            )}

          </div>
        ) : (
          <div className="text-center p-6 space-y-3">
            <AlertTriangle className="w-10 h-10 text-accent-red mx-auto" />
            <p className="text-text-secondary text-sm">Failed to resolve active challenge template.</p>
          </div>
        )}
      </main>

      {/* FOOTER ACTION BOARD FEEDBACK CHEERS */}
      <footer className={`p-6 border-t border-border-subtle bg-bg-card ${
        hasChecked 
          ? isCorrect 
            ? 'bg-accent-green/5 border-accent-green/30' 
            : 'bg-accent-red/5 border-accent-red/30'
          : ''
      }`}>
        <div className="max-w-md mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          
          {/* Correction explanations */}
          <div className="flex-1">
            {hasChecked ? (
              <div className="flex items-start gap-2.5">
                {isCorrect ? (
                  <>
                    <CheckCircle className="w-5 h-5 text-accent-green stroke-[3] mt-0.5" />
                    <div>
                      <strong className="text-accent-green text-sm block">Uitmuntend! Excellent!</strong>
                      <span className="text-xs text-text-secondary">Your spelling is precise! +10 XP earned.</span>
                    </div>
                  </>
                ) : (
                  <>
                    <AlertTriangle className="w-5 h-5 text-accent-red mt-0.5" />
                    <div>
                      <strong className="text-accent-red text-sm block">Incorrect Response</strong>
                      <span className="text-xs text-text-secondary block">Correct translation was:</span>
                      <span className="text-xs text-text-primary font-mono bg-bg-primary px-2 py-0.5 rounded italic">
                        "{activeExercise?.correctAnswer}"
                      </span>
                    </div>
                  </>
                )
              }
              </div>
            ) : (
              <span className="text-xs text-text-secondary leading-normal">
                Double-check inputs, letters, or tiles before executing confirmation rules.
              </span>
            )}
          </div>

          {/* Core check buttons */}
          <div>
            {!hasChecked ? (
              <button
                onClick={handleCheckAnswer}
                className="w-full sm:w-auto px-10 py-3.5 bg-accent-orange text-text-primary font-bold uppercase text-xs tracking-wider rounded-xl hover:bg-accent-orange/90 transition-all cursor-pointer shadow"
              >
                Check Answer
              </button>
            ) : (
              <button
                onClick={handleNextStep}
                className={`w-full sm:w-auto px-10 py-3.5 text-text-primary font-bold uppercase text-xs tracking-wider rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2 ${
                  isCorrect
                    ? 'bg-accent-green hover:bg-accent-green/90 shadow-[0_4px_10px_rgba(76,175,130,0.2)]'
                    : 'bg-accent-orange hover:bg-accent-orange/90 shadow'
                }`}
              >
                <span>Continue</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>

        </div>
      </footer>

    </div>
  );
}
