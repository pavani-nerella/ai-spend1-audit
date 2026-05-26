'use client';

import SpendForm from '@/src/components/SpendForm';

export default function Home() {
  return (
    <main className="min-h-screen bg-neutral-950 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="text-center space-y-3">
          <span className="px-3 py-1 text-xs font-semibold bg-indigo-950 text-indigo-300 border border-indigo-800 rounded-full tracking-wider uppercase">
            Beta - SaaS Cost Optimizer
          </span>
          <h1 className="text-4xl font-extrabold text-white tracking-tight sm:text-5xl">
            AI Spend Audit
          </h1>
          <p className="text-neutral-400 max-w-xl mx-auto text-sm">
            Analyze your workspace configurations, identify operational licensing redundancies, and cut structural overhead instantly.
          </p>
        </div>

        {/* This loads your spend form component */}
        <SpendForm />
      </div>
    </main>
  );
}