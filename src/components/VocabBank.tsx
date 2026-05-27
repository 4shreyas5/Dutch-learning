import { useState, useMemo } from 'react';
import { VOCABULARY_BANK } from '../data/curriculum';
import { VocabItem } from '../types';
import { Search, Bookmark, BookmarkCheck, Volume2, ArrowUpDown, Tag } from 'lucide-react';

interface VocabBankProps {
  bookmarkedIds: string[];
  onToggleBookmark: (vocabId: string) => void;
  onShowToast: (msg: string) => void;
}

export default function VocabBank({ bookmarkedIds, onToggleBookmark, onShowToast }: VocabBankProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLevel, setSelectedLevel] = useState<string>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [showOnlyBookmarks, setShowOnlyBookmarks] = useState(false);
  const [sortBy, setSortBy] = useState<'alpha' | 'difficulty' | 'category'>('alpha');

  // Compute available categories dynamically
  const categories = useMemo(() => {
    const list = new Set(VOCABULARY_BANK.map(v => v.category));
    return ['all', ...Array.from(list)];
  }, []);

  // Web Speech synthesis triggers
  const playSpeech = (word: string, article?: string) => {
    if (!('speechSynthesis' in window)) {
      onShowToast('Text-to-speech is un-enabled in this container or browser.');
      return;
    }
    window.speechSynthesis.cancel();
    const cleanWord = article ? `${article} ${word}` : word;
    const utterance = new SpeechSynthesisUtterance(cleanWord);
    utterance.lang = 'nl-NL';
    utterance.rate = 0.82; // Set premium educational slow speed
    
    // Attempt Dutch-focused native voices
    const voices = window.speechSynthesis.getVoices();
    const nlVoice = voices.find(v => v.lang.startsWith('nl'));
    if (nlVoice) utterance.voice = nlVoice;

    window.speechSynthesis.speak(utterance);
    onShowToast(`Speaking: "${cleanWord}"`);
  };

  // Filter & sort entries
  const filteredVocab = useMemo(() => {
    let result = [...VOCABULARY_BANK];

    // Filter by Search Query (English or Dutch)
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(v => 
        v.word.toLowerCase().includes(q) || 
        v.english.toLowerCase().includes(q) ||
        (v.exampleDutch && v.exampleDutch.toLowerCase().includes(q))
      );
    }

    // Filter by Level
    if (selectedLevel !== 'all') {
      result = result.filter(v => v.level === selectedLevel);
    }

    // Filter by Category
    if (selectedCategory !== 'all') {
      result = result.filter(v => v.category === selectedCategory);
    }

    // Filter by bookmarks
    if (showOnlyBookmarks) {
      result = result.filter(v => bookmarkedIds.includes(v.id));
    }

    // Apply Sorting algorithm
    if (sortBy === 'alpha') {
      result.sort((a, b) => a.word.localeCompare(b.word));
    } else if (sortBy === 'difficulty') {
      const levelsMap: { [key: string]: number } = { A1: 1, A2: 2, B1: 3, B2: 4, C1: 5, C2: 6 };
      result.sort((a, b) => (levelsMap[a.level] || 0) - (levelsMap[b.level] || 0));
    } else if (sortBy === 'category') {
      result.sort((a, b) => a.category.localeCompare(b.category));
    }

    return result;
  }, [searchQuery, selectedLevel, selectedCategory, showOnlyBookmarks, bookmarkedIds, sortBy]);

  return (
    <div id="vocabularyBankModule" className="space-y-6">
      
      {/* Search & Statistics Card */}
      <div className="bg-bg-card border border-border-subtle p-5 rounded-2xl">
        <h2 className="text-xl font-bold serif-font mb-4 text-text-primary flex items-center gap-2">
          📚 Woordenboek
          <span className="text-xs font-normal text-text-secondary">
            ({filteredVocab.length} words displaying)
          </span>
        </h2>

        {/* Search bar */}
        <div className="relative mb-4">
          <input
            type="text"
            placeholder="Search Dutch dictionary or English meanings..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full bg-bg-primary border border-border-subtle hover:border-[#1E2D45] focus:border-accent-orange rounded-xl pl-11 pr-4 py-3 text-sm text-text-primary transition-all focus:outline-none"
          />
          <Search className="absolute left-4 top-3.5 w-4 h-4 text-text-secondary" />
        </div>

        {/* Level Pills & Filter grid */}
        <div className="flex flex-wrap gap-2 mb-3">
          {['all', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'].map(lvl => (
            <button
              key={lvl}
              onClick={() => setSelectedLevel(lvl)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                selectedLevel === lvl
                  ? 'bg-accent-orange text-text-primary shadow-sm'
                  : 'bg-bg-primary text-text-secondary border border-border-subtle hover:text-text-primary'
              }`}
            >
              {lvl === 'all' ? 'All Levels' : lvl}
            </button>
          ))}
        </div>

        {/* Categories drops and bookmarks filters */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-border-subtle">
          <div className="flex items-center gap-2">
            <Tag className="w-3.5 h-3.5 text-accent-gold" />
            <select
              value={selectedCategory}
              onChange={e => setSelectedCategory(e.target.value)}
              className="bg-bg-primary border border-border-subtle rounded-lg px-2 py-1 text-xs text-text-primary focus:outline-none"
            >
              <option value="all">All Categories</option>
              {categories.filter(c => c !== 'all').map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowOnlyBookmarks(prev => !prev)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                showOnlyBookmarks
                  ? 'bg-accent-gold/15 text-accent-gold border border-accent-gold/40'
                  : 'bg-bg-primary text-text-secondary border border-border-subtle hover:text-text-primary'
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" />
              My Words ({bookmarkedIds.length})
            </button>

            <button
              onClick={() => {
                if (sortBy === 'alpha') setSortBy('difficulty');
                else if (sortBy === 'difficulty') setSortBy('category');
                else setSortBy('alpha');
              }}
              className="px-3 py-1.5 rounded-lg bg-bg-primary text-text-secondary border border-border-subtle text-xs flex items-center gap-1.5 hover:text-text-primary cursor-pointer"
            >
              <ArrowUpDown className="w-3.5 h-3.5" />
              Sort: {sortBy === 'alpha' ? 'Alphabet' : sortBy === 'difficulty' ? 'Difficulty' : 'Category'}
            </button>
          </div>
        </div>
      </div>

      {/* Vocabulary list displays */}
      <div className="space-y-3 max-h-[50vh] overflow-y-auto pr-1">
        {filteredVocab.length === 0 ? (
          <div className="bg-bg-card border border-border-subtle p-8 rounded-2xl text-center">
            <p className="text-text-secondary text-sm">No dictionary terms matching your search credentials.</p>
          </div>
        ) : (
          filteredVocab.map(v => {
            const isBookmarked = bookmarkedIds.includes(v.id);
            return (
              <div 
                key={v.id} 
                className="bg-bg-card border border-border-subtle p-4 rounded-xl hover:border-accent-gold/30 transition-all flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  {/* Word title header */}
                  <div className="flex items-center gap-2 flex-wrap">
                    {v.article && (
                      <span className="text-xs font-mono font-bold uppercase px-1.5 py-0.5 rounded bg-accent-blue/10 text-accent-blue">
                        {v.article}
                      </span>
                    )}
                    <h3 className="text-lg font-bold serif-font text-text-primary">
                      {v.word}
                    </h3>
                    <span className="text-[10px] font-mono font-bold tracking-widest uppercase bg-border-subtle text-text-secondary px-1.5 py-0.5 rounded-full">
                      {v.level}
                    </span>
                    <span className="text-[10px] bg-bg-primary text-accent-gold border border-accent-gold/20 px-1.5 py-0.5 rounded-full font-medium">
                      {v.category}
                    </span>
                  </div>

                  {/* Phonetic and Translation details */}
                  <div className="flex gap-4 text-xs font-mono">
                    <span className="text-accent-gold">{v.phonetic}</span>
                    <span className="text-text-secondary italic">&mdash; meaning:</span>
                    <span className="text-text-primary font-sans font-medium">{v.english}</span>
                  </div>

                  {/* Context sentence */}
                  {v.exampleDutch && (
                    <div className="mt-2 text-xs p-2.5 rounded bg-bg-primary/50 border-l-2 border-accent-orange border-opacity-60">
                      <p className="text-text-primary font-medium italic">"{v.exampleDutch}"</p>
                      <p className="text-text-secondary mt-0.5">"{v.exampleEnglish}"</p>
                    </div>
                  )}
                </div>

                {/* Actions panels */}
                <div className="flex items-center justify-end gap-2 mt-2 md:mt-0 border-t md:border-t-0 pt-2 md:pt-0 border-border-subtle">
                  <button
                    onClick={() => playSpeech(v.word, v.article)}
                    className="w-9 h-9 rounded-lg bg-bg-primary hover:bg-border-subtle border border-border-subtle flex items-center justify-center text-text-secondary hover:text-text-primary transition-all cursor-pointer"
                    title="Read Pronunciation"
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>

                  <button
                    onClick={() => onToggleBookmark(v.id)}
                    className={`w-9 h-9 rounded-lg border flex items-center justify-center transition-all cursor-pointer ${
                      isBookmarked
                        ? 'bg-accent-gold/10 border-accent-gold/50 text-accent-gold'
                        : 'bg-bg-primary border-border-subtle text-text-secondary hover:text-text-primary'
                    }`}
                    title={isBookmarked ? 'Unbookmark' : 'Bookmark to My Words'}
                  >
                    {isBookmarked ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

    </div>
  );
}
