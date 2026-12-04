'use client';

import { useHealth } from '@/hooks/useHealth';

export function SystemStatusBadge() {
  const { data, loading, error, refresh } = useHealth();

  const statusLabel = loading
    ? 'Checking backend...'
    : error
      ? 'Backend Disconnected'
      : 'Backend Connected';

  return (
    <div className="border border-[#232730] bg-[#16191F] rounded-md px-4 py-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-3">
        <span
          className={`h-2 w-2 rounded-full shrink-0 ${
            loading
              ? 'bg-amber-400'
              : error
                ? 'bg-red-500'
                : 'bg-[#10B981]'
          }`}
          aria-hidden="true"
        />
        <div className="flex flex-col gap-0.5">
          <span className="text-sm font-medium text-[#E6E8EB]">
            {statusLabel}
          </span>
          <span className="text-xs font-mono text-[#8B929B]">
            {loading
              ? 'GET /api/health'
              : error
                ? error
                : `${data?.service} · ${data?.timestamp}`}
          </span>
        </div>
      </div>

      <button
        type="button"
        onClick={() => void refresh()}
        disabled={loading}
        className="self-start sm:self-auto px-3 py-1.5 text-xs font-medium text-[#E6E8EB] bg-[#0D0F12] hover:bg-[#1E222A] border border-[#232730] rounded transition-colors disabled:opacity-50 cursor-pointer"
      >
        {loading ? 'Checking...' : 'Re-check'}
      </button>
    </div>
  );
}
