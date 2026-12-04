'use client';

import { useState } from 'react';
import type { Topic } from '@/types/curriculum';
import type { LessonLevel, LessonResponse } from '@/types/learn';
import { LessonCardsDeck } from './LessonCardsDeck';

type LearnTab = 'concept' | 'syntax' | 'gfg';

const LANGUAGE_LABELS: Record<string, string> = {
  cpp: 'C++',
  java: 'Java',
  python: 'Python',
  html: 'HTML',
  css: 'CSS',
  tailwind: 'Tailwind',
  javascript: 'JavaScript',
  typescript: 'TypeScript',
  react: 'React',
  nextjs: 'Next.js',
};

interface LearnPaneProps {
  topic: Topic;
  language: string;
  lesson: LessonResponse | null;
  loadingLesson: boolean;
  lessonError: string | null;
  cooldownSeconds: number;
  isFocused?: boolean;
  onToggleFocus?: () => void;
  onChangeLanguage: (language: string) => void;
  onGenerateLesson: (level: LessonLevel) => void;
  onFocusPractice: () => void;
  onQuizComplete: (score: number, total: number) => number;
}

export function LearnPane({
  topic,
  language,
  lesson,
  loadingLesson,
  lessonError,
  cooldownSeconds,
  isFocused = false,
  onToggleFocus,
  onChangeLanguage,
  onGenerateLesson,
  onFocusPractice,
  onQuizComplete,
}: LearnPaneProps) {
  const [activeTab, setActiveTab] = useState<LearnTab>('concept');

  const targetLevel: LessonLevel =
    activeTab === 'syntax' ? 'quick-syntax' : 'beginner';

  return (
    <section
      className={`flex flex-col h-full bg-[#0D0F12] min-h-0 transition-colors duration-150 ${
        isFocused
          ? ''
          : 'border-b lg:border-b-0 lg:border-r border-[#232730] hover:bg-[#0F1216]'
      }`}
    >
      {/* Topic Header & Language Switcher */}
      <div className="p-4 border-b border-[#232730] space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <h1 className="text-base font-semibold text-[#E6E8EB]">
              {topic.title}
            </h1>
            <p className="text-xs text-[#8B929B]">{topic.summary}</p>
          </div>

          <div className="flex items-center gap-1 bg-[#16191F] p-1 rounded border border-[#232730]">
            {topic.supportedLanguages.map((lang) => (
              <button
                key={lang}
                type="button"
                onClick={() => onChangeLanguage(lang)}
                className={`px-2.5 py-1 text-xs font-mono rounded transition-colors cursor-pointer ${
                  language === lang
                    ? 'bg-[#232730] text-[#E6E8EB]'
                    : 'text-[#8B929B] hover:text-[#E6E8EB]'
                }`}
              >
                {LANGUAGE_LABELS[lang] ?? lang}
              </button>
            ))}
          </div>
        </div>

        {/* Tabs */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1">
            {(
              [
                { id: 'concept', label: 'Cards & Quiz' },
                { id: 'syntax', label: 'Quick Syntax' },
                { id: 'gfg', label: 'GfG Reference' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded border transition-colors cursor-pointer ${
                  activeTab === tab.id
                    ? 'bg-[#16191F] text-[#E6E8EB] border-[#232730]'
                    : 'border-transparent text-[#8B929B] hover:text-[#E6E8EB]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {activeTab !== 'gfg' && (
              <button
                type="button"
                disabled={loadingLesson || cooldownSeconds > 0}
                onClick={() => onGenerateLesson(targetLevel)}
                className="px-3 py-1.5 text-xs font-medium rounded bg-[#10B981] text-[#0D0F12] hover:bg-[#0EA572] transition-colors disabled:opacity-50 cursor-pointer shrink-0"
              >
                {loadingLesson
                  ? 'Building Deck...'
                  : cooldownSeconds > 0
                    ? `Wait ${cooldownSeconds}s`
                    : lesson
                      ? 'Reload Deck'
                      : activeTab === 'syntax'
                        ? 'Syntax Cards'
                        : 'Start Lesson Cards'}
              </button>
            )}
            {onToggleFocus && (
              <button
                type="button"
                onClick={onToggleFocus}
                className="px-2.5 py-1.5 text-xs font-mono text-[#8B929B] hover:text-[#E6E8EB] bg-[#16191F] border border-[#232730] rounded transition-colors cursor-pointer"
              >
                {isFocused ? 'Exit Focus (Esc)' : 'Focus'}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Tab Body */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Practice Challenge */}
        <div className="p-3.5 rounded border border-[#232730] bg-[#16191F] space-y-1">
          <span className="text-[10px] font-mono uppercase tracking-wider text-[#10B981]">
            Coding Challenge
          </span>
          <p className="text-xs text-[#E6E8EB] leading-relaxed">
            {topic.problemStatement}
          </p>
        </div>

        {activeTab === 'gfg' ? (
          <div className="p-4 rounded border border-[#232730] bg-[#16191F] space-y-3">
            <h2 className="text-sm font-medium text-[#E6E8EB]">
              Verified GeeksforGeeks Syllabus Reference
            </h2>
            <p className="text-xs text-[#8B929B] leading-relaxed">
              Use this canonical reference alongside the Study Cards and Quiz
              Cards for deeper reading and edge-case examples.
            </p>
            <a
              href={topic.gfgUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-3 py-2 text-xs font-mono text-[#10B981] bg-[#0D0F12] border border-[#232730] rounded hover:border-[#10B981] transition-colors"
            >
              <span>Open GeeksforGeeks Guide</span>
              <span aria-hidden="true">↗</span>
            </a>
          </div>
        ) : (
          <>
            {lessonError && (
              <div className="p-3 text-xs border border-red-900/60 bg-red-950/30 text-red-300 rounded">
                {lessonError}
              </div>
            )}

            {loadingLesson ? (
              <div
                className="p-4 rounded border border-[#232730] bg-[#16191F] space-y-3 animate-pulse"
                aria-label="Generating lesson cards"
              >
                <div className="h-3 w-1/3 rounded bg-[#232730]" />
                <div className="h-2.5 w-full rounded bg-[#232730]" />
                <div className="h-2.5 w-5/6 rounded bg-[#232730]" />
                <div className="h-20 w-full rounded bg-[#0D0F12] border border-[#232730]" />
              </div>
            ) : lesson ? (
              <LessonCardsDeck
                topicId={lesson.topicId}
                language={lesson.language}
                cards={lesson.cards}
                mcqs={lesson.mcqs}
                cached={lesson.cached}
                onFocusPractice={onFocusPractice}
                onQuizComplete={onQuizComplete}
              />
            ) : (
              <div className="p-6 rounded border border-dashed border-[#232730] text-center space-y-2">
                <p className="text-xs text-[#8B929B]">
                  Click{' '}
                  <span className="text-[#E6E8EB] font-medium">
                    {activeTab === 'syntax'
                      ? 'Syntax Cards'
                      : 'Start Lesson Cards'}
                  </span>{' '}
                  to learn{' '}
                  <span className="font-mono text-[#10B981]">
                    {LANGUAGE_LABELS[language] ?? language}
                  </span>{' '}
                  step-by-step with bite-sized cards, examples, and a quiz deck.
                </p>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
