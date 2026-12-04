'use client';

import type { ReviewResponse } from '@/types/learn';

interface ReviewDrawerProps {
  isOpen: boolean;
  review: ReviewResponse | null;
  userCode: string;
  xpAwarded: number | null;
  onClose: () => void;
}

export function ReviewDrawer({
  isOpen,
  review,
  userCode,
  xpAwarded,
  onClose,
}: ReviewDrawerProps) {
  if (!isOpen || !review) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-black/65"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative z-10 w-full max-w-3xl bg-[#0D0F12] border-l border-[#232730] h-full flex flex-col">
        {/* Header */}
        <div className="px-5 py-4 border-b border-[#232730] bg-[#16191F] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span
              className={`px-2.5 py-1 text-xs font-mono rounded border ${
                review.passed
                  ? 'bg-emerald-950/50 text-[#10B981] border-emerald-800/60'
                  : 'bg-red-950/40 text-red-300 border-red-900/60'
              }`}
            >
              {review.passed ? 'PASSED' : 'NEEDS REVISION'}
            </span>
            {review.passed && xpAwarded !== null && (
              <span className="text-xs font-mono text-[#10B981]">
                +{xpAwarded} XP
              </span>
            )}
            <span className="text-xs font-mono text-[#8B929B]">
              {review.cached ? 'Cached (0 tokens)' : 'Senior Review · NIM'}
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="px-2.5 py-1 text-xs font-mono text-[#8B929B] hover:text-[#E6E8EB] border border-[#232730] rounded cursor-pointer"
          >
            Close
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* Bugs */}
          <div className="space-y-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#8B929B]">
              Bugs &amp; Edge Cases
            </h3>
            {review.bugs.length === 0 ? (
              <p className="text-xs text-[#10B981]">
                No functional bugs detected.
              </p>
            ) : (
              <ul className="space-y-1.5">
                {review.bugs.map((bug, idx) => (
                  <li
                    key={idx}
                    className="p-2.5 rounded border border-red-900/40 bg-red-950/20 text-xs text-red-200"
                  >
                    {bug}
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Syntax & Clean Code */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="p-3.5 rounded border border-[#232730] bg-[#16191F] space-y-1">
              <h4 className="text-xs font-medium text-[#E6E8EB]">
                Syntax Feedback
              </h4>
              <p className="text-xs text-[#8B929B] leading-relaxed">
                {review.syntaxFeedback || 'Syntax looks clean.'}
              </p>
            </div>
            <div className="p-3.5 rounded border border-[#232730] bg-[#16191F] space-y-1">
              <h4 className="text-xs font-medium text-[#E6E8EB]">
                Clean Code Suggestion
              </h4>
              <p className="text-xs text-[#8B929B] leading-relaxed">
                {review.cleanCodeSuggestion || 'Good structure.'}
              </p>
            </div>
          </div>

          {/* Senior Habits */}
          {review.seniorHabits.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#8B929B]">
                Senior Habits Takeaways
              </h3>
              <ul className="space-y-1.5">
                {review.seniorHabits.slice(0, 3).map((habit, idx) => (
                  <li
                    key={idx}
                    className="px-3 py-2 rounded border border-[#232730] bg-[#16191F] text-xs text-[#E6E8EB]"
                  >
                    • {habit}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Side-by-side Code Comparison */}
          <div className="space-y-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#8B929B]">
              Your Code vs. Senior Refactored Code
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="rounded border border-[#232730] bg-[#16191F] overflow-hidden">
                <div className="px-3 py-1.5 border-b border-[#232730] text-[11px] font-mono text-[#8B929B]">
                  Your Submission
                </div>
                <pre className="p-3 text-xs font-mono text-[#E6E8EB] overflow-x-auto whitespace-pre-wrap">
                  {userCode}
                </pre>
              </div>
              <div className="rounded border border-[#232730] bg-[#16191F] overflow-hidden">
                <div className="px-3 py-1.5 border-b border-[#232730] text-[11px] font-mono text-[#10B981]">
                  Senior Refactored
                </div>
                <pre className="p-3 text-xs font-mono text-[#E6E8EB] overflow-x-auto whitespace-pre-wrap">
                  {review.refactoredCode || userCode}
                </pre>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
