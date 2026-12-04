import { SystemStatusBadge } from '@/components/SystemStatusBadge';

export default function HomePage() {
  return (
    <main className="flex-1 flex flex-col">
      <header className="border-b border-[#232730] bg-[#0D0F12]">
        <div className="max-w-5xl mx-auto px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="font-mono text-xs px-1.5 py-0.5 rounded bg-[#16191F] border border-[#232730] text-[#10B981]">
              CS
            </span>
            <span className="text-sm font-semibold tracking-tight text-[#E6E8EB]">
              Axiom Study
            </span>
          </div>
          <span className="text-xs font-mono text-[#8B929B]">
            Phase 1 · Foundation
          </span>
        </div>
      </header>

      <section className="max-w-5xl w-full mx-auto px-6 py-12 flex flex-col gap-8">
        <div className="flex flex-col gap-2 max-w-2xl">
          <h1 className="text-2xl font-semibold tracking-tight text-[#E6E8EB]">
            CS &amp; Full-Stack Learning Workspace
          </h1>
          <p className="text-sm text-[#8B929B] leading-relaxed">
            Monorepo foundation is active. Next.js App Router frontend on{' '}
            <code className="font-mono text-xs text-[#E6E8EB] bg-[#181B20] px-1.5 py-0.5 rounded">
              /client
            </code>{' '}
            communicating with the Express + TypeScript API on{' '}
            <code className="font-mono text-xs text-[#E6E8EB] bg-[#181B20] px-1.5 py-0.5 rounded">
              /server
            </code>
            .
          </p>
        </div>

        <SystemStatusBadge />
      </section>
    </main>
  );
}
