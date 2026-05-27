import { useState } from 'react';
import { UserStats } from '../types';
import { Compass, Target, GraduationCap, CheckCircle2 } from 'lucide-react';

interface OnboardingProps {
  onComplete: (stats: Partial<UserStats>) => void;
}

const AVATARS = ['🧔', '👩', '🦁', '🚲', '🧀', '🌷', '🏰', '🦉', '🎨', '💼'];

export default function Onboarding({ onComplete }: OnboardingProps) {
  const [step, setStep] = useState<number>(0);
  const [goal, setGoal] = useState<string>('General Learning');
  const [minutes, setMinutes] = useState<number>(10);
  const [placement, setPlacement] = useState<string>('beginner');
  const [avatar, setAvatar] = useState<string>('🧔');
  const [username, setUsername] = useState<string>('');
  const [errorText, setErrorText] = useState<string>('');

  const nextStep = () => {
    if (step === 3 && !username.trim()) {
      setErrorText('Please specify a username to customize your luxury study credentials.');
      return;
    }
    setErrorText('');
    setStep(prev => prev + 1);
  };

  const prevStep = () => {
    setErrorText('');
    setStep(prev => prev - 1);
  };

  const finish = () => {
    onComplete({
      goal,
      dailyGoalMinutes: minutes,
      placement,
      avatar,
      username: username.trim() || 'Studerend',
      onboarded: true,
      joinedDate: new Date().toISOString().split('T')[0]
    });
  };

  return (
    <div id="onboardingScreen" className="min-h-screen bg-bg-primary text-text-primary flex items-center justify-center p-4">
      <div className="w-full max-w-lg bg-bg-card border border-border-subtle p-8 rounded-2xl shadow-2xl relative overflow-hidden transition-all duration-300">
        
        {/* Splash Shimmer gloss effect */}
        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-accent-orange via-accent-gold to-accent-blue" />
        
        {/* STEP 0: Splash Welcome screen */}
        {step === 0 && (
          <div className="text-center py-6 flex flex-col items-center">
            <div className="w-24 h-24 rounded-full bg-accent-orange/10 flex items-center justify-center text-5xl mb-6 shadow-lg relative border border-accent-orange/30 animate-pulse">
              🇳🇱
              <div className="absolute bottom-0 right-0 bg-accent-gold text-xs px-1.5 py-0.5 rounded-full font-bold">NL</div>
            </div>
            
            <h1 className="text-4xl font-bold serif-font text-text-primary tracking-tight mb-2">
              LearnNL
            </h1>
            <p className="text-accent-gold font-medium text-xs tracking-widest uppercase mb-4 italic">
              The Luxury Language Academy
            </p>
            
            <p className="text-text-secondary text-sm max-w-sm mb-8 leading-relaxed">
              Experience Dutch education like a premium subscription. Think "The Economist meets a luxury private language school" &mdash; rigorous, aesthetic, and fully synchronized.
            </p>

            <button
              id="beginOnboardingBtn"
              onClick={nextStep}
              className="w-full max-w-xs py-4.5 bg-accent-orange text-text-primary hover:bg-accent-orange/90 font-bold tracking-wide uppercase text-xs rounded-xl shadow-lg cursor-pointer transform hover:scale-[1.02] active:scale-[0.98] transition-all"
            >
              Begin Journey
            </button>
          </div>
        )}

        {/* STEP 1: What is your Goal? */}
        {step === 1 && (
          <div>
            <div className="flex items-center gap-2 mb-2 text-accent-orange text-xs tracking-widest uppercase font-bold">
              <Compass className="w-4 h-4" /> Goal Configuration
            </div>
            <h2 className="text-2xl font-bold serif-font mb-6">
              What is your primary goal for studying Dutch?
            </h2>

            <div className="space-y-3 mb-8">
              {[
                { label: 'Residential Visa (Inburgering)', value: 'Residential Visa', icon: '🏛️' },
                { label: 'Travel & Exploration', value: 'Travel', icon: '🚲' },
                { label: 'Career Opportunities', value: 'Work', icon: '💼' },
                { label: 'Relocating to the Netherlands', value: 'Move to Netherlands', icon: '🏙️' },
                { label: 'General Intellectual Curiosity', value: 'General Learning', icon: '📖' }
              ].map(opt => (
                <button
                  key={opt.value}
                  onClick={() => setGoal(opt.value)}
                  className={`w-full flex items-center justify-between p-4.5 rounded-xl border transition-all text-left cursor-pointer ${
                    goal === opt.value
                      ? 'border-accent-orange bg-accent-orange/5 text-text-primary'
                      : 'border-border-subtle bg-bg-primary hover:border-text-secondary/30 text-text-secondary hover:text-text-primary'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <span className="text-2xl">{opt.icon}</span>
                    <span className="font-medium text-sm">{opt.label}</span>
                  </div>
                  {goal === opt.value && <CheckCircle2 className="w-5 h-5 text-accent-orange fill-accent-orange/10" />}
                </button>
              ))}
            </div>

            <div className="flex gap-4">
              <button
                onClick={prevStep}
                className="flex-1 py-3.5 border border-border-subtle bg-transparent text-text-secondary hover:text-text-primary rounded-xl font-bold text-xs uppercase"
              >
                Back
              </button>
              <button
                onClick={nextStep}
                className="flex-1 py-3.5 bg-accent-orange text-text-primary rounded-xl font-bold text-xs uppercase hover:bg-accent-orange/90 cursor-pointer"
              >
                Continue
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: Daily Goal Picker (Minutes/Intensity) */}
        {step === 2 && (
          <div>
            <div className="flex items-center gap-2 mb-2 text-accent-gold text-xs tracking-widest uppercase font-bold">
              <Target className="w-4 h-4" /> Commitment Level
            </div>
            <h2 className="text-2xl font-bold serif-font mb-2">
              Select your daily study tempo
            </h2>
            <p className="text-text-secondary text-sm mb-6 leading-relaxed">
              We recommend persistent micro-learning for cognitive resonance.
            </p>

            <div className="space-y-4 mb-8">
              {[
                { label: 'Casual', value: 5, description: '5 minutes per day' },
                { label: 'Standard', value: 10, description: '10 minutes per day' },
                { label: 'Serious', value: 15, description: '15 minutes per day' },
                { label: 'Intense', value: 20, description: '20 minutes per day' }
              ].map(opt => (
                <button
                  key={opt.value}
                  onClick={() => setMinutes(opt.value)}
                  className={`w-full p-4 rounded-xl border text-left flex justify-between items-center transition-all cursor-pointer ${
                    minutes === opt.value
                      ? 'border-accent-gold bg-accent-gold/5 text-text-primary'
                      : 'border-border-subtle bg-bg-primary hover:border-text-secondary/30 text-text-secondary hover:text-text-primary'
                  }`}
                >
                  <div>
                    <span className="font-bold text-sm block">{opt.label}</span>
                    <span className="text-xs opacity-80">{opt.description}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-accent-gold">+{opt.value * 2} XP Daily Goal</span>
                    {minutes === opt.value && <div className="w-3 h-3 rounded-full bg-accent-gold" />}
                  </div>
                </button>
              ))}
            </div>

            <div className="flex gap-4">
              <button
                onClick={prevStep}
                className="flex-1 py-3.5 border border-border-subtle bg-transparent text-text-secondary hover:text-text-primary rounded-xl font-bold text-xs uppercase"
              >
                Back
              </button>
              <button
                onClick={nextStep}
                className="flex-1 py-3.5 bg-accent-orange text-text-primary rounded-xl font-bold text-xs uppercase hover:bg-accent-orange/90 cursor-pointer"
              >
                Continue
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: Level Placement Selector */}
        {step === 3 && (
          <div>
            <div className="flex items-center gap-2 mb-2 text-accent-blue text-xs tracking-widest uppercase font-bold">
              <GraduationCap className="w-4 h-4" /> Level Assessment
            </div>
            <h2 className="text-2xl font-bold serif-font mb-4">
              Specify your current Dutch proficiency
            </h2>

            <div className="space-y-3 mb-6">
              {[
                { label: 'Complete Beginner (A0-A1)', value: 'beginner', description: 'Starting with zero background. Perfecting G sounds & greetings.' },
                { label: 'Some Knowledge (A1-A2)', value: 'some', description: 'Understand basic items but looking to compose real sentences.' },
                { label: 'Conversationalist (B1+)', value: 'intermediate', description: 'Comfortable with basics. Entering BSN bureaucracy or employment dialogues.' }
              ].map(opt => (
                <button
                  key={opt.value}
                  onClick={() => setPlacement(opt.value)}
                  className={`w-full p-4.5 rounded-xl border text-left transition-all cursor-pointer ${
                    placement === opt.value
                      ? 'border-accent-blue bg-accent-blue/5 text-text-primary'
                      : 'border-border-subtle bg-bg-primary hover:border-text-secondary/30 text-text-secondary hover:text-text-primary'
                  }`}
                >
                  <span className="font-bold text-sm block mb-1">{opt.label}</span>
                  <p className="text-xs opacity-80 leading-relaxed">{opt.description}</p>
                </button>
              ))}
            </div>

            {/* Custom Interactive Username Fields */}
            <div className="mb-6">
              <label className="block text-xs text-text-secondary uppercase tracking-widest font-bold mb-2">
                Your Academy Credentials Name
              </label>
              <input
                type="text"
                placeholder="Enter Username"
                value={username}
                onChange={e => setUsername(e.target.value)}
                className="w-full bg-bg-primary border border-border-subtle rounded-xl p-3 text-sm text-text-primary placeholder:text-text-secondary/50 focus:outline-none focus:border-accent-orange text-center"
              />
              {errorText && <p className="text-accent-red text-xs mt-2 text-center">{errorText}</p>}
            </div>

            <div className="flex gap-4">
              <button
                onClick={prevStep}
                className="flex-1 py-3.5 border border-border-subtle bg-transparent text-text-secondary hover:text-text-primary rounded-xl font-bold text-xs uppercase"
              >
                Back
              </button>
              <button
                onClick={nextStep}
                className="flex-1 py-3.5 bg-accent-orange text-text-primary rounded-xl font-bold text-xs uppercase hover:bg-accent-orange/90 cursor-pointer"
              >
                Select Credentials
              </button>
            </div>
          </div>
        )}

        {/* STEP 4: Character Avatar picker & Finish */}
        {step === 4 && (
          <div className="text-center">
            <h2 className="text-2xl font-bold serif-font mb-2">Choose your custom seal badge</h2>
            <p className="text-text-secondary text-xs tracking-wide uppercase mb-6">
              Choose your profile avatar character
            </p>

            {/* Custom emoji grid */}
            <div className="grid grid-cols-5 gap-4 mb-8">
              {AVATARS.map(item => (
                <button
                  key={item}
                  onClick={() => setAvatar(item)}
                  className={`w-14 h-14 rounded-full flex items-center justify-center text-3xl border transition-all cursor-pointer ${
                    avatar === item
                      ? 'border-accent-gold bg-accent-gold/10 scale-110 shadow-lg'
                      : 'border-border-subtle bg-bg-primary hover:border-text-secondary/30'
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>

            <p className="text-text-secondary text-xs mb-8">
              You selected <span className="text-accent-gold font-bold">{avatar} {username}</span> with a focus on Dutch <span className="text-accent-orange font-bold">{goal}</span>.
            </p>

            <div className="flex gap-4">
              <button
                onClick={prevStep}
                className="flex-1 py-3.5 border border-border-subtle bg-transparent text-text-secondary hover:text-text-primary rounded-xl font-bold text-xs uppercase"
              >
                Back
              </button>
              <button
                onClick={finish}
                className="flex-1 py-3.5 bg-accent-orange text-text-primary rounded-xl font-bold text-xs uppercase hover:bg-accent-orange/90 shadow-[0_4px_15px_rgba(232,82,26,0.3)] cursor-pointer"
              >
                Enter Academy
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
