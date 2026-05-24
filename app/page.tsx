'use client';

import SpendForm from '../src/components/SpendForm';

export default function Home() {
  return (
    <main className="min-h-screen bg-neutral-950 text-neutral-100 flex flex-col items-center justify-center p-6">
      <div className="max-w-4xl w-full space-y-8 my-10">
        
        {/* Header Section */}
        <div className="text-center space-y-3">
          <span className="px-3 py-1 text-xs font-semibold bg-blue-950 text-blue-400 border border-blue-900 rounded-full uppercase tracking-wider">
            Beta - SaaS Cost Optimizer
          </span>
          <h1 className="text-4xl font-black tracking-tight sm:text-6xl bg-gradient-to-r from-blue-400 via-indigo-400 to-emerald-400 bg-clip-text text-transparent">
            AI Spend Audit
          </h1>
          <p className="text-neutral-400 max-w-xl mx-auto text-base sm:text-lg">
            మీ స్టార్టప్ AI టూల్స్ కోసం ఎంత ఎక్కువ ఖర్చు చేస్తుందో ఇప్పుడే లైవ์గా లెక్కగట్టి, డబ్బును ఆదా చేసుకోండి.
          </p>
        </div>

        {/* Main Form Box */}
        <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6 sm:p-8 shadow-2xl">
          <SpendForm />
        </div>

        {/* Footer info */}
        <div className="text-center text-xs text-neutral-600">
          Powered by Next.js & Tailwind CSS • Built for Credex Assignment
        </div>

      </div>
    </main>
  );
}