import React, { useState, useEffect } from 'react';
import { VOCABULARY_BANK } from '../data/curriculum';
import { VocabItem } from '../types';
import { RefreshCw, BookOpen, Layers, CheckCircle, HelpCircle, Volume2 } from 'lucide-react';

interface PracticeDeckProps {
  bookmarkedIds: string[];
  onEarnXp: (xp: number) => void;
  onShowToast: (msg: string) => void;
}

export default function PracticeDeck({ bookmarkedIds, onEarnXp, onShowToast }: PracticeDeckProps) {
  const [deck, setDeck] = useState<VocabItem[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [deckType, setDeckType] = useState<'bookmarks' | 'all'>('all');
  const [completedCount, setCompletedCount] = useState(0);

  // Initialize deck based on selection type
  useEffect(() => {
    let list: VocabItem[] = [];
    if (deckType === 'bookmarks') {
      list = VOCABULARY_BANK.filter(v => bookmarkedIds.includes(v.id));
    } else {
      list = [...VOCABULARY_BANK].sort(() => 0.5 - Math.random()).slice(0, 15);
    }
    
    setDeck(list);
    setCurrentIdx(0);
    setIsFlipped(false);
    setCompletedCount(0);
  }, [deckType, bookmarkedIds]);

  const activeCard = deck[currentIdx];

  const handleFlip = () => {
    setIsFlipped(prev => !prev);
  };

  const handleSpeaker = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!activeCard) return;
    if (!('speechSynthesis' in window)) {
      onShowToast('Text to Speech is un-enabled in this container.');
      return;
    }
    window.speechSynthesis.cancel();
    const reading = activeCard.article ? `${activeCard.article} ${activeCard.word}` : activeCard.word;
    const utterance = new SpeechSynthesisUtterance(reading);
    utterance.lang = 'nl-NL';
    utterance.rate = 0.8;
    window.speechSynthesis.speak(utterance);
  };

  const handleCardFeedback = (knewIt: boolean) => {
    setIsFlipped(false);
    
    // Tiny delay to wait for flip-back animation smoothly
    setTimeout(() => {
      if (knewIt) {
        onEarnXp(5);
        onShowToast('Succeed! earned +5 XP');
        setCompletedCount(prev => prev + 1);
      }
      
      if (currentIdx < deck.length - 1) {
        setCurrentIdx(prev => prev + 1);
      } else {
        // Recycle or shuffle general decks
        onShowToast('Practice Deck session complete!');
        // Back to 0 index
        setCurrentIdx(0);
      }
    }, 200);
  };

  const restartDeck = () => {
    const list = deckType === 'bookmarks'
      ? VOCABULARY_BANK.filter(v => bookmarkedIds.includes(v.id))
      : [...VOCABULARY_BANK].sort(() => 0.5 - Math.random()).slice(0, 15);
    setDeck(list);
    setCurrentIdx(0);
    setIsFlipped(false);
    setCompletedCount(0);
    onShowToast('Practice Deck Shuffled & Reset.');
  };

  return (
    <div id="spacedRepetitionModule" className="space-y-6">
      <div className="bg-bg-card border border-border-subtle p-5 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold serif-font text-text-primary flex items-center gap-2">
            🃏 Spaced Repetition
          </h2>
          <p className="text-text-secondary text-xs mt-1">
            Build rapid recall. Flip to verify spelling, article, and context.
          </p>
        </div>

        {/* Deck Selectors */}
        <div className="flex bg-bg-primary rounded-xl p-1 border border-border-subtle">
          <button
            onClick={() => setDeckType('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              deckType === 'all'
                ? 'bg-accent-orange text-text-primary'
                : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            Random 15
          </button>
          <button
            onClick={() => setDeckType('bookmarks')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all relative cursor-pointer ${
              deckType === 'bookmarks'
                ? 'bg-accent-orange text-text-primary'
                : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            Bookmarked ({bookmarkedIds.length})
          </button>
        </div>
      </div>

      {deck.length === 0 ? (
        <div className="bg-bg-card border border-border-subtle p-12 rounded-2xl text-center space-y-4">
          <BookOpen className="w-12 h-12 text-accent-gold mx-auto opacity-60" />
          <h3 className="text-lg serif-font font-bold">Your bookmark deck is empty</h3>
          <p className="text-text-secondary text-sm max-w-sm mx-auto leading-relaxed">
            Browse the <strong>Woordenboek (Vocab Bank)</strong> tab and click the bookmark flag icon to feed your custom practice card decks!
          </p>
          <button 
            onClick={() => setDeckType('all')}
            className="px-6 py-2.5 bg-accent-orange text-text-primary text-xs font-bold uppercase rounded-lg hover:bg-accent-orange/90 cursor-pointer"
          >
            Practice Random 15 instead
          </button>
        </div>
      ) : (
        <div className="max-w-md mx-auto space-y-6">
          
          {/* Deck Progression Stats */}
          <div className="flex items-center justify-between text-xs text-text-secondary px-2">
            <span className="flex items-center gap-1">
              <Layers className="w-3.5 h-3.5 text-accent-gold" />
              Card {currentIdx + 1} of {deck.length}
            </span>
            <span>Reviewed: {completedCount} card(s)</span>
          </div>

          {/* Flashcard 3D Perspective container */}
          <div 
            onClick={handleFlip}
            className="perspective-1000 h-80 w-full cursor-pointer relative"
          >
            <div className={`w-full h-full duration-500 preserve-3d relative transition-transform ${
              isFlipped ? 'rotate-y-180' : ''
            }`}>
              
              {/* CARD FRONT SIDE (Dutch word) */}
              <div className="absolute inset-0 bg-bg-card border border-border-subtle text-text-primary rounded-2xl flex flex-col justify-between p-6 backface-hidden shadow-xl hover:border-accent-gold/40 transition-all">
                {/* Level Tag Header */}
                <div className="flex justify-between items-center text-xs text-text-secondary">
                  <span className="font-mono tracking-widest uppercase">{activeCard?.level} Lesson Deck</span>
                  <HelpCircle className="w-4 h-4 text-accent-gold opacity-55" />
                </div>

                {/* Main front focus vocabulary */}
                <div className="text-center py-4 space-y-2">
                  {activeCard?.article && (
                    <span className="text-sm font-bold uppercase tracking-wider text-accent-blue font-mono">
                      {activeCard.article}
                    </span>
                  )}
                  <h3 className="text-3xl font-bold serif-font text-text-primary tracking-tight">
                    {activeCard?.word}
                  </h3>
                  <p className="text-xs text-text-secondary font-mono">Tap to flip card & reveal</p>
                </div>

                {/* Audio voice trigger footer */}
                <div className="flex justify-between items-center">
                  <span className="text-[10px] text-text-secondary uppercase tracking-wider bg-bg-primary px-2.5 py-1 rounded">
                    Category: {activeCard?.category}
                  </span>
                  <button
                    onClick={handleSpeaker}
                    className="w-10 h-10 rounded-full bg-bg-primary border border-border-subtle flex items-center justify-center text-text-secondary hover:text-text-primary transition-all cursor-pointer hover:border-accent-orange"
                    title="Audio pronunciation speech"
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* CARD BACK SIDE (English translation & Example sentences) */}
              <div className="absolute inset-0 bg-bg-elevated border-2 border-accent-gold/40 text-text-primary rounded-2xl flex flex-col justify-between p-6 backface-hidden rotate-y-180 shadow-2xl">
                
                {/* Front recap header */}
                <div className="flex justify-between items-center text-xs text-accent-gold border-b border-border-subtle pb-2">
                  <span className="font-mono">{activeCard?.word} &mdash; Phonetics:</span>
                  <span className="font-mono font-bold text-xs">{activeCard?.phonetic}</span>
                </div>

                {/* English translations */}
                <div className="text-center py-2 space-y-3">
                  <div className="text-xs tracking-wider uppercase text-text-secondary font-mono">English Definition</div>
                  <h4 className="text-2xl font-bold serif-font text-[#FAF8F2] italic">
                    {activeCard?.english}
                  </h4>

                  {activeCard?.exampleDutch && (
                    <div className="bg-bg-primary/40 border-l border-accent-gold p-3 rounded text-left mt-2">
                      <p className="text-xs italic text-text-primary">"{activeCard.exampleDutch}"</p>
                      <p className="text-[10px] text-text-secondary mt-1">"{activeCard.exampleEnglish}"</p>
                    </div>
                  )}
                </div>

                {/* Click to flip suggestion footer */}
                <div className="text-center text-[11px] text-text-secondary mt-1">
                  Tap to flip back
                </div>
              </div>

            </div>
          </div>

          {/* Spaced repetition review decision board */}
          {isFlipped && (
            <div className="grid grid-cols-2 gap-4 animate-fade-in">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleCardFeedback(false);
                }}
                className="py-3 bg-bg-card hover:bg-[#1E2D45] border border-border-subtle text-text-secondary hover:text-text-primary text-xs font-bold uppercase rounded-xl transition-all cursor-pointer"
              >
                Needs Practice 🔄
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleCardFeedback(true);
                }}
                className="py-3 bg-accent-gold/20 hover:bg-accent-gold/30 border border-accent-gold text-accent-gold text-xs font-bold uppercase rounded-xl transition-all shadow-md flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <CheckCircle className="w-3.5 h-3.5" />
                I Know It!
              </button>
            </div>
          )}

          {/* Shuffle control deck */}
          <div className="flex justify-center pt-2">
            <button
              onClick={restartDeck}
              className="text-text-secondary hover:text-text-primary text-xs font-medium flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Reshuffle Practice Deck
            </button>
          </div>

        </div>
      )}

    </div>
  );
}
