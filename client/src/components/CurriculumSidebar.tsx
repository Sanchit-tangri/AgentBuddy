'use client';

import { useState } from 'react';
import type { Topic, Track } from '@/types/curriculum';
import type { RankTitle } from '@/types/progress';

interface CurriculumSidebarProps {
  tracks: Track[];
  activeTopicId: string | null;
  completedTopicIds: string[];
  xp: number;
  rank: RankTitle;
  nextThreshold: number;
  percent: number;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
  onSelectTopic: (topic: Topic) => void;
  onOpenMemory: () => void;
}

export function CurriculumSidebar({
  tracks,
  activeTopicId,
  completedTopicIds,
  xp,
  rank,
  nextThreshold,
  percent,
  isOpenMobile,
  onCloseMobile,
  onSelectTopic,
  onOpenMemory,
}: CurriculumSidebarProps) {
  const [expandedTracks, setExpandedTracks] = useState<Record<string, boolean>>({
    'cs-core': true,
    'fullstack-web': true,
    'system-design': false,
  });

  const toggleTrack = (trackId: string) => {
    setExpandedTracks((prev) => ({ ...prev, [trackId]: !prev[trackId] }));
  };

  const sidebarContent = (
    <aside className="w-72 h-full bg-[#0D0F12] border-r border-[#232730] flex flex-col">
      {/* Minimal XP & Rank Bar */}
      <div className="p-4 border-b border-[#232730] bg-[#16191F]/60">
        <div className="flex items-center justify-between text-xs mb-2">
          <span className="font-medium text-[#E6E8EB]">{rank}</span>
          <span className="font-mono text-[#8B929B]">
            {xp} / {nextThreshold} XP
          </span>
        </div>
        <div className="h-1 w-full bg-[#232730] rounded-full overflow-hidden">
          <div
            className="h-full bg-[#10B981] transition-all duration-300"
            style={{ width: `${Math.min(100, Math.max(4, percent))}%` }}
          />
        </div>
      </div>

      {/* Collapsible Track Tree */}
      <nav className="flex-1 overflow-y-auto p-3 space-y-3">
        {tracks.map((track) => {
          const isExpanded = Boolean(expandedTracks[track.id]);
          const completedInTrack = track.topics.filter((t) =>
            completedTopicIds.includes(t.id)
          ).length;

          return (
            <div key={track.id} className="space-y-1">
              <button
                type="button"
                onClick={() => toggleTrack(track.id)}
                className="w-full flex items-center justify-between px-2 py-1.5 text-left rounded hover:bg-[#16191F] transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-[10px] font-mono text-[#8B929B]">
                    {isExpanded ? '▾' : '▸'}
                  </span>
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#8B929B] truncate">
                    {track.title}
                  </span>
                </div>
                {track.locked ? (
                  <span className="text-[10px] font-mono px-1.5 py-0.5 rounded border border-[#232730] text-[#8B929B]">
                    Locked
                  </span>
                ) : (
                  <span className="text-[10px] font-mono text-[#8B929B]">
                    {completedInTrack}/{track.topics.length}
                  </span>
                )}
              </button>

              {isExpanded && (
                <div className="pl-3 space-y-0.5">
                  {track.topics.map((topic) => {
                    const isActive = topic.id === activeTopicId;
                    const isDone = completedTopicIds.includes(topic.id);

                    return (
                      <button
                        key={topic.id}
                        type="button"
                        disabled={topic.locked}
                        onClick={() => {
                          onSelectTopic(topic);
                          onCloseMobile();
                        }}
                        className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded text-left text-xs transition-colors ${
                          topic.locked
                            ? 'opacity-45 cursor-not-allowed text-[#8B929B]'
                            : isActive
                              ? 'bg-[#16191F] text-[#E6E8EB] border border-[#232730]'
                              : 'text-[#8B929B] hover:text-[#E6E8EB] hover:bg-[#16191F]/50 cursor-pointer'
                        }`}
                      >
                        <span className="truncate">{topic.title}</span>
                        {isDone && (
                          <span
                            className="text-[#10B981] font-mono text-xs shrink-0"
                            title="Completed"
                          >
                            ✓
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      {/* AI Memory Trigger */}
      <div className="p-3 border-t border-[#232730]">
        <button
          type="button"
          onClick={() => {
            onOpenMemory();
            onCloseMobile();
          }}
          className="w-full px-3 py-2 text-xs font-medium text-[#E6E8EB] bg-[#16191F] hover:bg-[#1E222A] border border-[#232730] rounded flex items-center justify-between transition-colors cursor-pointer"
        >
          <span>My AI Memory</span>
          <span className="font-mono text-[10px] text-[#10B981]">Rolling</span>
        </button>
      </div>
    </aside>
  );

  return (
    <>
      {/* Desktop fixed rail */}
      <div className="hidden lg:block h-full shrink-0">{sidebarContent}</div>

      {/* Mobile slide-over drawer */}
      {isOpenMobile && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/60"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-50 h-full">{sidebarContent}</div>
        </div>
      )}
    </>
  );
}
