'use client';

import { useCallback, useEffect, useState } from 'react';
import { fetchCurriculum } from '@/lib/api/curriculum';
import { requestLesson, submitCodeReview } from '@/lib/api/learn';
import { useHealth } from '@/hooks/useHealth';
import { useLearnerMemory } from '@/hooks/useLearnerMemory';
import { useProgress } from '@/hooks/useProgress';
import type { Topic, Track } from '@/types/curriculum';
import type {
  LessonLevel,
  LessonResponse,
  ReviewResponse,
} from '@/types/learn';
import { CurriculumSidebar } from './CurriculumSidebar';
import { LearnPane } from './LearnPane';
import { MemoryDrawer } from './MemoryDrawer';
import { PracticeIdePane } from './PracticeIdePane';
import { ReviewDrawer } from './ReviewDrawer';

export function StudyArena() {
  const [tracks, setTracks] = useState<Track[]>([]);
  const [loadingCurriculum, setLoadingCurriculum] = useState(true);
  const [curriculumError, setCurriculumError] = useState<string | null>(null);

  const [activeTopic, setActiveTopic] = useState<Topic | null>(null);
  const [language, setLanguage] = useState<string>('python');
  const [code, setCode] = useState<string>('');

  const [lesson, setLesson] = useState<LessonResponse | null>(null);
  const [loadingLesson, setLoadingLesson] = useState(false);
  const [lessonError, setLessonError] = useState<string | null>(null);

  const [review, setReview] = useState<ReviewResponse | null>(null);
  const [loadingReview, setLoadingReview] = useState(false);
  const [reviewError, setReviewError] = useState<string | null>(null);
  const [xpAwarded, setXpAwarded] = useState<number | null>(null);

  const [cooldownSeconds, setCooldownSeconds] = useState(0);
  const [mobilePane, setMobilePane] = useState<'learn' | 'practice'>('learn');
  const [focusMode, setFocusMode] = useState<'none' | 'learn' | 'practice'>(
    'none'
  );
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [memoryOpen, setMemoryOpen] = useState(false);
  const [reviewOpen, setReviewOpen] = useState(false);

  const health = useHealth();
  const progress = useProgress();
  const memory = useLearnerMemory();

  // Escape key closes spotlight focus mode (or drawers)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (reviewOpen) {
        setReviewOpen(false);
        return;
      }
      if (memoryOpen) {
        setMemoryOpen(false);
        return;
      }
      if (focusMode !== 'none') {
        setFocusMode('none');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [focusMode, memoryOpen, reviewOpen]);

  // 3-second AI cooldown timer
  useEffect(() => {
    if (cooldownSeconds <= 0) return;
    const timer = window.setTimeout(() => {
      setCooldownSeconds((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [cooldownSeconds]);

  // Load curriculum on mount
  useEffect(() => {
    let active = true;
    fetchCurriculum()
      .then((res) => {
        if (!active) return;
        setTracks(res.tracks);
        const firstTopic = res.tracks[0]?.topics[0];
        if (firstTopic) {
          const initialLang = firstTopic.supportedLanguages[0] ?? 'python';
          setActiveTopic(firstTopic);
          setLanguage(initialLang);
          setCode(firstTopic.starterCode[initialLang] ?? '');
        }
      })
      .catch((err) => {
        if (!active) return;
        setCurriculumError(
          err instanceof Error ? err.message : 'Failed to load curriculum.'
        );
      })
      .finally(() => {
        if (active) setLoadingCurriculum(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleSelectTopic = useCallback((topic: Topic) => {
    const defaultLang = topic.supportedLanguages[0] ?? 'python';
    setActiveTopic(topic);
    setLanguage(defaultLang);
    setCode(topic.starterCode[defaultLang] ?? '');
    setLesson(null);
    setLessonError(null);
    setReview(null);
    setReviewError(null);
    setXpAwarded(null);
  }, []);

  const handleChangeLanguage = useCallback(
    (nextLang: string) => {
      if (!activeTopic) return;
      setLanguage(nextLang);
      setCode(activeTopic.starterCode[nextLang] ?? '');
      setLesson(null);
      setLessonError(null);
      setReview(null);
      setReviewError(null);
    },
    [activeTopic]
  );

  const handleGenerateLesson = useCallback(
    async (level: LessonLevel) => {
      if (!activeTopic || cooldownSeconds > 0) return;
      setFocusMode('learn');
      setLoadingLesson(true);
      setLessonError(null);
      try {
        const res = await requestLesson(activeTopic.id, language, level);
        setLesson(res);
        setCooldownSeconds(3);
      } catch (err) {
        setLessonError(
          err instanceof Error ? err.message : 'Failed to generate lesson.'
        );
      } finally {
        setLoadingLesson(false);
      }
    },
    [activeTopic, cooldownSeconds, language]
  );

  const handleSubmitReview = useCallback(async () => {
    if (!activeTopic || cooldownSeconds > 0) return;
    setLoadingReview(true);
    setReviewError(null);
    try {
      const res = await submitCodeReview(activeTopic.id, language, code);
      setReview(res);
      setCooldownSeconds(3);
      if (res.passed) {
        const { xpEarned } = progress.awardTopicPass(activeTopic.id);
        setXpAwarded(xpEarned);
      } else {
        setXpAwarded(null);
      }
      setReviewOpen(true);
      void memory.refreshMemory();
    } catch (err) {
      setReviewError(
        err instanceof Error ? err.message : 'Failed to review code.'
      );
    } finally {
      setLoadingReview(false);
    }
  }, [activeTopic, code, cooldownSeconds, language, memory, progress]);

  return (
    <div className="h-screen flex flex-col bg-[#0D0F12] text-[#E6E8EB] overflow-hidden">
      {/* Top Bar */}
      <header className="h-12 shrink-0 border-b border-[#232730] bg-[#0D0F12] px-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileSidebarOpen(true)}
            className="lg:hidden px-2 py-1 text-xs font-mono border border-[#232730] bg-[#16191F] rounded cursor-pointer"
          >
            Menu
          </button>
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs px-1.5 py-0.5 rounded bg-[#16191F] border border-[#232730] text-[#10B981]">
              CS
            </span>
            <span className="text-sm font-semibold tracking-tight">
              Axiom Study Arena
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMemoryOpen(true)}
            className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium bg-[#16191F] hover:bg-[#1E222A] border border-[#232730] rounded transition-colors cursor-pointer"
          >
            <span>My AI Memory</span>
          </button>
          <div className="flex items-center gap-1.5 text-[11px] font-mono text-[#8B929B]">
            <span
              className={`h-2 w-2 rounded-full ${
                health.loading
                  ? 'bg-amber-400'
                  : health.error
                    ? 'bg-red-500'
                    : 'bg-[#10B981]'
              }`}
            />
            <span className="hidden sm:inline">
              {health.error ? 'Offline' : 'Connected'}
            </span>
          </div>
        </div>
      </header>

      {/* Main Arena */}
      <div className="flex-1 flex min-h-0">
        <CurriculumSidebar
          tracks={tracks}
          activeTopicId={activeTopic?.id ?? null}
          completedTopicIds={progress.completedTopicIds}
          xp={progress.xp}
          rank={progress.rank}
          nextThreshold={progress.nextThreshold}
          percent={progress.percent}
          isOpenMobile={mobileSidebarOpen}
          onCloseMobile={() => setMobileSidebarOpen(false)}
          onSelectTopic={handleSelectTopic}
          onOpenMemory={() => setMemoryOpen(true)}
        />

        <main className="flex-1 min-w-0 min-h-0">
          {loadingCurriculum ? (
            <div className="h-full flex items-center justify-center text-xs font-mono text-[#8B929B]">
              Loading curriculum...
            </div>
          ) : curriculumError || !activeTopic ? (
            <div className="h-full flex items-center justify-center p-6">
              <div className="p-4 border border-red-900/60 bg-red-950/30 text-red-300 rounded text-xs">
                {curriculumError ?? 'No curriculum topics found.'}
              </div>
            </div>
          ) : (
            <div className="h-full flex flex-col lg:grid lg:grid-cols-2 min-h-0">
              {/* Mobile / Tablet Pane Switcher */}
              <div className="lg:hidden shrink-0 grid grid-cols-2 border-b border-[#232730] bg-[#16191F]">
                <button
                  type="button"
                  onClick={() => setMobilePane('learn')}
                  className={`py-2.5 text-xs font-medium border-b-2 transition-colors cursor-pointer ${
                    mobilePane === 'learn'
                      ? 'border-[#10B981] text-[#E6E8EB]'
                      : 'border-transparent text-[#8B929B]'
                  }`}
                >
                  Learn
                </button>
                <button
                  type="button"
                  onClick={() => setMobilePane('practice')}
                  className={`py-2.5 text-xs font-medium border-b-2 transition-colors cursor-pointer ${
                    mobilePane === 'practice'
                      ? 'border-[#10B981] text-[#E6E8EB]'
                      : 'border-transparent text-[#8B929B]'
                  }`}
                >
                  Practice IDE
                </button>
              </div>

              <div
                className={`${
                  mobilePane === 'learn' ? 'flex' : 'hidden'
                } lg:flex flex-col flex-1 min-h-0`}
              >
                <LearnPane
                  topic={activeTopic}
                  language={language}
                  lesson={lesson}
                  loadingLesson={loadingLesson}
                  lessonError={lessonError}
                  cooldownSeconds={cooldownSeconds}
                  onToggleFocus={() => setFocusMode('learn')}
                  onChangeLanguage={handleChangeLanguage}
                  onGenerateLesson={(lvl) => void handleGenerateLesson(lvl)}
                  onFocusPractice={() => {
                    setMobilePane('practice');
                    setFocusMode('practice');
                  }}
                  onQuizComplete={(score, total) =>
                    progress.awardQuizBonus(activeTopic.id, score, total)
                  }
                />
              </div>

              <div
                className={`${
                  mobilePane === 'practice' ? 'flex' : 'hidden'
                } lg:flex flex-col flex-1 min-h-0`}
              >
                <PracticeIdePane
                  language={language}
                  code={code}
                  loadingReview={loadingReview}
                  reviewError={reviewError}
                  cooldownSeconds={cooldownSeconds}
                  hasReviewResult={review !== null}
                  onToggleFocus={() => setFocusMode('practice')}
                  onFocusEditor={() => setFocusMode('practice')}
                  onChangeCode={setCode}
                  onResetCode={() =>
                    setCode(activeTopic.starterCode[language] ?? '')
                  }
                  onSubmitReview={() => void handleSubmitReview()}
                  onOpenReview={() => setReviewOpen(true)}
                />
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Spotlight Pop-up Modal (Blurs background while interacting) */}
      {activeTopic && focusMode !== 'none' && (
        <div className="fixed inset-0 z-40 flex items-center justify-center p-3 sm:p-6">
          <div
            className="fixed inset-0 bg-[#0D0F12]/75 backdrop-blur-md transition-opacity"
            onClick={() => setFocusMode('none')}
            aria-hidden="true"
          />
          <div
            className={`relative z-10 w-full flex flex-col rounded-lg border border-[#333945] bg-[#0D0F12] shadow-2xl overflow-hidden ${
              focusMode === 'learn'
                ? 'max-w-3xl h-[86vh]'
                : 'max-w-5xl h-[88vh]'
            }`}
          >
            {focusMode === 'learn' ? (
              <LearnPane
                topic={activeTopic}
                language={language}
                lesson={lesson}
                loadingLesson={loadingLesson}
                lessonError={lessonError}
                cooldownSeconds={cooldownSeconds}
                isFocused
                onToggleFocus={() => setFocusMode('none')}
                onChangeLanguage={handleChangeLanguage}
                onGenerateLesson={(lvl) => void handleGenerateLesson(lvl)}
                onFocusPractice={() => {
                  setMobilePane('practice');
                  setFocusMode('practice');
                }}
                onQuizComplete={(score, total) =>
                  progress.awardQuizBonus(activeTopic.id, score, total)
                }
              />
            ) : (
              <PracticeIdePane
                language={language}
                code={code}
                problemStatement={activeTopic.problemStatement}
                loadingReview={loadingReview}
                reviewError={reviewError}
                cooldownSeconds={cooldownSeconds}
                hasReviewResult={review !== null}
                isFocused
                onToggleFocus={() => setFocusMode('none')}
                onChangeCode={setCode}
                onResetCode={() =>
                  setCode(activeTopic.starterCode[language] ?? '')
                }
                onSubmitReview={() => void handleSubmitReview()}
                onOpenReview={() => setReviewOpen(true)}
              />
            )}
          </div>
        </div>
      )}

      {/* Drawers */}
      <MemoryDrawer
        isOpen={memoryOpen}
        profile={memory.profile}
        loading={memory.loading}
        error={memory.error}
        onClose={() => setMemoryOpen(false)}
        onRemoveItem={memory.removeItem}
      />

      <ReviewDrawer
        isOpen={reviewOpen}
        review={review}
        userCode={code}
        xpAwarded={xpAwarded}
        onClose={() => setReviewOpen(false)}
      />
    </div>
  );
}
