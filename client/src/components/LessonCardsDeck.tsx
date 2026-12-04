'use client';

import { useEffect, useState } from 'react';
import type { LessonCard, McqQuestion } from '@/types/learn';

interface LessonCardsDeckProps {
  topicId: string;
  language: string;
  cards: LessonCard[];
  mcqs: McqQuestion[];
  cached: boolean;
  onFocusPractice: () => void;
  onQuizComplete: (score: number, total: number) => number;
}

type DeckMode = 'study' | 'quiz';

export function LessonCardsDeck({
  topicId,
  language,
  cards,
  mcqs,
  cached,
  onFocusPractice,
  onQuizComplete,
}: LessonCardsDeckProps) {
  const [mode, setMode] = useState<DeckMode>('study');
  const [cardIndex, setCardIndex] = useState(0);

  const [mcqIndex, setMcqIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);
  const [quizXpEarned, setQuizXpEarned] = useState(0);

  // Reset deck state when topic, language, or cards change
  useEffect(() => {
    setMode('study');
    setCardIndex(0);
    setMcqIndex(0);
    setSelectedOption(null);
    setScore(0);
    setQuizFinished(false);
    setQuizXpEarned(0);
  }, [topicId, language, cards]);

  const currentCard = cards[cardIndex];
  const currentMcq = mcqs[mcqIndex];
  const isLastCard = cardIndex >= cards.length - 1;

  const handleSelectOption = (optionIdx: number) => {
    if (selectedOption !== null || !currentMcq) return;
    setSelectedOption(optionIdx);
    if (optionIdx === currentMcq.correctIndex) {
      setScore((prev) => prev + 1);
    }
  };

  const handleNextMcq = () => {
    if (mcqIndex < mcqs.length - 1) {
      setMcqIndex((prev) => prev + 1);
      setSelectedOption(null);
      return;
    }
    const earned = onQuizComplete(score, mcqs.length);
    setQuizXpEarned(earned);
    setQuizFinished(true);
  };

  const handleRestartQuiz = () => {
    setMcqIndex(0);
    setSelectedOption(null);
    setScore(0);
    setQuizFinished(false);
    setQuizXpEarned(0);
  };

  return (
    <div className="space-y-3">
      {/* Mode Switcher + Cache Status */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center gap-1 p-1 rounded border border-[#232730] bg-[#16191F]">
          <button
            type="button"
            onClick={() => setMode('study')}
            className={`px-2.5 py-1 text-xs font-medium rounded transition-colors cursor-pointer ${
              mode === 'study'
                ? 'bg-[#232730] text-[#E6E8EB]'
                : 'text-[#8B929B] hover:text-[#E6E8EB]'
            }`}
          >
            1. Study Cards ({cards.length})
          </button>
          <button
            type="button"
            onClick={() => setMode('quiz')}
            className={`px-2.5 py-1 text-xs font-medium rounded transition-colors cursor-pointer ${
              mode === 'quiz'
                ? 'bg-[#232730] text-[#E6E8EB]'
                : 'text-[#8B929B] hover:text-[#E6E8EB]'
            }`}
          >
            2. Quiz Cards ({mcqs.length})
          </button>
        </div>

        <span className="text-[11px] font-mono text-[#8B929B]">
          {cached ? 'Cached (0 tokens)' : 'Live NIM'}
        </span>
      </div>

      {/* STUDY CARDS DECK */}
      {mode === 'study' && currentCard && (
        <div className="rounded border border-[#232730] bg-[#16191F] overflow-hidden">
          {/* Card Progress Bar */}
          <div className="px-4 py-2.5 border-b border-[#232730] flex items-center justify-between text-[11px] font-mono text-[#8B929B]">
            <span>
              Card {cardIndex + 1} of {cards.length}
            </span>
            <div className="flex items-center gap-1">
              {cards.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  aria-label={`Go to card ${idx + 1}`}
                  onClick={() => setCardIndex(idx)}
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                    idx === cardIndex
                      ? 'w-5 bg-[#10B981]'
                      : idx < cardIndex
                        ? 'w-2 bg-[#10B981]/50'
                        : 'w-2 bg-[#232730]'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Card Content */}
          <div className="p-4 space-y-4">
            <div className="space-y-1.5">
              <h3 className="text-sm font-semibold text-[#E6E8EB]">
                {currentCard.title}
              </h3>
              <p className="text-xs text-[#E6E8EB]/90 leading-relaxed">
                {currentCard.explanation}
              </p>
            </div>

            {currentCard.example && (
              <div className="border-l-2 border-[#10B981] pl-3 py-0.5 space-y-1">
                <span className="text-[10px] font-mono uppercase tracking-wider text-[#10B981]">
                  Example
                </span>
                <p className="text-xs text-[#8B929B] leading-relaxed">
                  {currentCard.example}
                </p>
              </div>
            )}

            {currentCard.codeSnippet && (
              <div className="rounded border border-[#232730] bg-[#0D0F12] overflow-hidden">
                <div className="px-3 py-1 border-b border-[#232730] text-[10px] font-mono text-[#8B929B]">
                  Snippet
                </div>
                <pre className="p-3 text-xs font-mono text-[#E6E8EB] overflow-x-auto whitespace-pre">
                  {currentCard.codeSnippet}
                </pre>
              </div>
            )}
          </div>

          {/* Card Navigation */}
          <div className="px-4 py-3 border-t border-[#232730] bg-[#0D0F12]/50 flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              disabled={cardIndex === 0}
              onClick={() => setCardIndex((prev) => Math.max(0, prev - 1))}
              className="px-3 py-1.5 text-xs font-medium text-[#8B929B] hover:text-[#E6E8EB] bg-[#16191F] border border-[#232730] rounded disabled:opacity-40 cursor-pointer"
            >
              ← Prev
            </button>

            <div className="flex items-center gap-2">
              {isLastCard ? (
                <>
                  <button
                    type="button"
                    onClick={onFocusPractice}
                    className="px-3 py-1.5 text-xs font-medium text-[#E6E8EB] bg-[#16191F] hover:bg-[#1E222A] border border-[#232730] rounded cursor-pointer"
                  >
                    Try Coding Challenge →
                  </button>
                  <button
                    type="button"
                    onClick={() => setMode('quiz')}
                    className="px-3 py-1.5 text-xs font-medium bg-[#10B981] text-[#0D0F12] hover:bg-[#0EA572] rounded cursor-pointer"
                  >
                    Start Quiz Cards →
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() =>
                    setCardIndex((prev) => Math.min(cards.length - 1, prev + 1))
                  }
                  className="px-3 py-1.5 text-xs font-medium bg-[#10B981] text-[#0D0F12] hover:bg-[#0EA572] rounded cursor-pointer"
                >
                  Next Card →
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* MCQ QUIZ CARDS DECK */}
      {mode === 'quiz' && (
        <div className="rounded border border-[#232730] bg-[#16191F] overflow-hidden">
          {quizFinished ? (
            <div className="p-5 space-y-4 text-center">
              <div className="space-y-1">
                <span className="text-[11px] font-mono uppercase tracking-wider text-[#10B981]">
                  Quiz Complete
                </span>
                <h3 className="text-base font-semibold text-[#E6E8EB]">
                  Score: {score} / {mcqs.length}
                </h3>
                {quizXpEarned > 0 && (
                  <p className="text-xs font-mono text-[#10B981]">
                    +{quizXpEarned} Bonus XP awarded
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={handleRestartQuiz}
                  className="px-3 py-1.5 text-xs font-medium text-[#E6E8EB] bg-[#0D0F12] hover:bg-[#1E222A] border border-[#232730] rounded cursor-pointer"
                >
                  Retry Quiz
                </button>
                <button
                  type="button"
                  onClick={onFocusPractice}
                  className="px-3 py-1.5 text-xs font-medium bg-[#10B981] text-[#0D0F12] hover:bg-[#0EA572] rounded cursor-pointer"
                >
                  Go to Coding Challenge →
                </button>
              </div>
            </div>
          ) : (
            currentMcq && (
              <>
                <div className="px-4 py-2.5 border-b border-[#232730] flex items-center justify-between text-[11px] font-mono text-[#8B929B]">
                  <span>
                    Question {mcqIndex + 1} of {mcqs.length}
                  </span>
                  <span>
                    Score: {score} / {mcqs.length}
                  </span>
                </div>

                <div className="p-4 space-y-3">
                  <p className="text-xs font-medium text-[#E6E8EB] leading-relaxed">
                    {currentMcq.question}
                  </p>

                  <div className="space-y-2">
                    {currentMcq.options.map((option, idx) => {
                      const isPicked = selectedOption === idx;
                      const isCorrect = idx === currentMcq.correctIndex;
                      const showResult = selectedOption !== null;

                      let borderStyle =
                        'border-[#232730] bg-[#0D0F12] hover:border-[#3A404D] text-[#E6E8EB]';
                      if (showResult && isCorrect) {
                        borderStyle =
                          'border-[#10B981] bg-emerald-950/35 text-[#E6E8EB]';
                      } else if (showResult && isPicked && !isCorrect) {
                        borderStyle =
                          'border-red-500/70 bg-red-950/30 text-red-200';
                      }

                      return (
                        <button
                          key={idx}
                          type="button"
                          disabled={showResult}
                          onClick={() => handleSelectOption(idx)}
                          className={`w-full text-left px-3 py-2.5 rounded border text-xs flex items-center gap-2.5 transition-colors cursor-pointer disabled:cursor-default ${borderStyle}`}
                        >
                          <span className="font-mono text-[11px] text-[#8B929B] shrink-0">
                            {String.fromCharCode(65 + idx)}.
                          </span>
                          <span>{option}</span>
                        </button>
                      );
                    })}
                  </div>

                  {selectedOption !== null && (
                    <div className="p-3 rounded border border-[#232730] bg-[#0D0F12] text-xs text-[#8B929B] leading-relaxed">
                      <span className="font-mono text-[#10B981] mr-1.5">
                        {selectedOption === currentMcq.correctIndex
                          ? 'Correct:'
                          : 'Explanation:'}
                      </span>
                      {currentMcq.explanation}
                    </div>
                  )}
                </div>

                <div className="px-4 py-3 border-t border-[#232730] bg-[#0D0F12]/50 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setMode('study')}
                    className="px-3 py-1.5 text-xs font-medium text-[#8B929B] hover:text-[#E6E8EB] cursor-pointer"
                  >
                    ← Back to Cards
                  </button>
                  <button
                    type="button"
                    disabled={selectedOption === null}
                    onClick={handleNextMcq}
                    className="px-3 py-1.5 text-xs font-medium bg-[#10B981] text-[#0D0F12] hover:bg-[#0EA572] rounded disabled:opacity-40 cursor-pointer"
                  >
                    {mcqIndex < mcqs.length - 1
                      ? 'Next Question →'
                      : 'Finish Quiz'}
                  </button>
                </div>
              </>
            )
          )}
        </div>
      )}
    </div>
  );
}
