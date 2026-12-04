'use client';

import Editor from '@monaco-editor/react';

const MONACO_LANGUAGE_MAP: Record<string, string> = {
  cpp: 'cpp',
  java: 'java',
  python: 'python',
  html: 'html',
  css: 'css',
  tailwind: 'html',
  javascript: 'javascript',
  typescript: 'typescript',
  react: 'typescript',
  nextjs: 'typescript',
};

interface PracticeIdePaneProps {
  language: string;
  code: string;
  problemStatement?: string;
  loadingReview: boolean;
  reviewError: string | null;
  cooldownSeconds: number;
  hasReviewResult: boolean;
  isFocused?: boolean;
  onToggleFocus?: () => void;
  onFocusEditor?: () => void;
  onChangeCode: (nextCode: string) => void;
  onResetCode: () => void;
  onSubmitReview: () => void;
  onOpenReview: () => void;
}

export function PracticeIdePane({
  language,
  code,
  problemStatement,
  loadingReview,
  reviewError,
  cooldownSeconds,
  hasReviewResult,
  isFocused = false,
  onToggleFocus,
  onFocusEditor,
  onChangeCode,
  onResetCode,
  onSubmitReview,
  onOpenReview,
}: PracticeIdePaneProps) {
  const monacoLanguage = MONACO_LANGUAGE_MAP[language] ?? 'plaintext';

  return (
    <section
      className={`flex flex-col h-full bg-[#0D0F12] min-h-0 transition-colors duration-150 ${
        isFocused ? '' : 'hover:bg-[#0F1216]'
      }`}
    >
      {/* Editor Toolbar */}
      <div className="px-4 py-2.5 border-b border-[#232730] bg-[#16191F] flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-[#E6E8EB]">
            Practice IDE
          </span>
          <span className="text-[11px] font-mono px-1.5 py-0.5 rounded bg-[#0D0F12] border border-[#232730] text-[#8B929B]">
            {monacoLanguage}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {hasReviewResult && (
            <button
              type="button"
              onClick={onOpenReview}
              className="px-2.5 py-1 text-xs font-medium text-[#10B981] bg-[#0D0F12] hover:bg-[#1E222A] border border-[#232730] rounded transition-colors cursor-pointer"
            >
              View Review
            </button>
          )}
          <button
            type="button"
            onClick={onResetCode}
            className="px-2.5 py-1 text-xs font-medium text-[#8B929B] hover:text-[#E6E8EB] bg-[#0D0F12] border border-[#232730] rounded transition-colors cursor-pointer"
          >
            Reset
          </button>
          <button
            type="button"
            disabled={loadingReview || cooldownSeconds > 0}
            onClick={onSubmitReview}
            className="px-3 py-1 text-xs font-medium rounded bg-[#10B981] text-[#0D0F12] hover:bg-[#0EA572] transition-colors disabled:opacity-50 cursor-pointer"
          >
            {loadingReview
              ? 'Reviewing...'
              : cooldownSeconds > 0
                ? `Wait ${cooldownSeconds}s`
                : 'Submit for Senior Review'}
          </button>
          {onToggleFocus && (
            <button
              type="button"
              onClick={onToggleFocus}
              className="px-2.5 py-1 text-xs font-mono text-[#8B929B] hover:text-[#E6E8EB] bg-[#0D0F12] border border-[#232730] rounded transition-colors cursor-pointer"
            >
              {isFocused ? 'Exit Focus (Esc)' : 'Focus IDE'}
            </button>
          )}
        </div>
      </div>

      {isFocused && problemStatement && (
        <div className="mx-4 mt-3 px-3.5 py-2.5 rounded border border-[#232730] bg-[#16191F] flex items-start gap-2.5">
          <span className="text-[10px] font-mono uppercase tracking-wider text-[#10B981] shrink-0 mt-0.5">
            Goal
          </span>
          <p className="text-xs text-[#E6E8EB] leading-relaxed">
            {problemStatement}
          </p>
        </div>
      )}

      {loadingReview && (
        <div className="mx-4 mt-3 p-2.5 rounded border border-[#232730] bg-[#16191F] flex items-center gap-3 animate-pulse">
          <div className="h-2 w-2 rounded-full bg-[#10B981]" />
          <div className="h-2.5 w-48 rounded bg-[#232730]" />
        </div>
      )}

      {reviewError && (
        <div className="mx-4 mt-3 p-2.5 text-xs border border-red-900/60 bg-red-950/30 text-red-300 rounded">
          {reviewError}
        </div>
      )}

      {/* Monaco Editor */}
      <div
        className="flex-1 min-h-[320px] p-2"
        onMouseDown={() => {
          if (!isFocused && onFocusEditor) onFocusEditor();
        }}
      >
        <div className="h-full w-full rounded border border-[#232730] hover:border-[#3A404D] transition-colors overflow-hidden">
          <Editor
            height="100%"
            language={monacoLanguage}
            value={code}
            theme="vs-dark"
            onChange={(val) => onChangeCode(val ?? '')}
            options={{
              minimap: { enabled: false },
              fontSize: 13,
              fontFamily: 'var(--font-jetbrains-mono), monospace',
              lineNumbers: 'on',
              scrollBeyondLastLine: false,
              automaticLayout: true,
              tabSize: 2,
              padding: { top: 12, bottom: 12 },
            }}
          />
        </div>
      </div>
    </section>
  );
}
