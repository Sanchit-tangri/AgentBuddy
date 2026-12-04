'use client';

import type { LearnerProfile, MemoryItemCategory } from '@/types/memory';

interface MemoryDrawerProps {
  isOpen: boolean;
  profile: LearnerProfile | null;
  loading: boolean;
  error: string | null;
  onClose: () => void;
  onRemoveItem: (category: MemoryItemCategory, value: string) => Promise<void>;
}

interface SectionConfig {
  title: string;
  category: MemoryItemCategory;
  items: string[];
  emptyText: string;
}

export function MemoryDrawer({
  isOpen,
  profile,
  loading,
  error,
  onClose,
  onRemoveItem,
}: MemoryDrawerProps) {
  if (!isOpen) return null;

  const sections: SectionConfig[] = profile
    ? [
        {
          title: 'Strengths',
          category: 'strengths',
          items: profile.strengths,
          emptyText: 'No strengths recorded yet. Submit a code review to start.',
        },
        {
          title: 'Weaknesses to Address',
          category: 'weaknesses',
          items: profile.weaknesses,
          emptyText: 'No active weaknesses logged.',
        },
        {
          title: 'Recurring Habits to Fix',
          category: 'recurringHabitsToFix',
          items: profile.recurringHabitsToFix,
          emptyText: 'No recurring habit notes.',
        },
      ]
    : [];

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-black/60"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative z-10 w-full max-w-md bg-[#0D0F12] border-l border-[#232730] h-full flex flex-col">
        <div className="px-5 py-4 border-b border-[#232730] flex items-center justify-between bg-[#16191F]">
          <div>
            <h2 className="text-sm font-semibold text-[#E6E8EB]">
              My AI Memory
            </h2>
            <p className="text-xs text-[#8B929B]">
              Rolling ~150-token context injected into Nemotron
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-2 py-1 text-xs font-mono text-[#8B929B] hover:text-[#E6E8EB] border border-[#232730] rounded cursor-pointer"
          >
            Esc
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {loading && !profile && (
            <p className="text-xs font-mono text-[#8B929B]">
              Loading learner profile...
            </p>
          )}
          {error && (
            <div className="p-3 text-xs border border-red-900/60 bg-red-950/30 text-red-300 rounded">
              {error}
            </div>
          )}

          {profile && (
            <>
              <div className="p-3.5 rounded border border-[#232730] bg-[#16191F] space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#8B929B]">Current Level</span>
                  <span className="font-mono text-[#10B981] uppercase">
                    {profile.currentLevel}
                  </span>
                </div>
                <p className="text-xs text-[#E6E8EB] leading-relaxed">
                  {profile.recentSummary}
                </p>
              </div>

              {sections.map((section) => (
                <div key={section.category} className="space-y-2">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-[#8B929B]">
                    {section.title}
                  </h3>
                  {section.items.length === 0 ? (
                    <p className="text-xs text-[#8B929B] italic">
                      {section.emptyText}
                    </p>
                  ) : (
                    <ul className="space-y-1.5">
                      {section.items.map((item) => (
                        <li
                          key={item}
                          className="flex items-center justify-between gap-2 px-3 py-2 rounded border border-[#232730] bg-[#16191F] text-xs text-[#E6E8EB]"
                        >
                          <span>{item}</span>
                          <button
                            type="button"
                            onClick={() =>
                              void onRemoveItem(section.category, item)
                            }
                            title="Remove resolved item"
                            className="text-[#8B929B] hover:text-red-400 font-mono px-1.5 py-0.5 rounded hover:bg-[#232730] transition-colors cursor-pointer shrink-0"
                          >
                            ×
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
