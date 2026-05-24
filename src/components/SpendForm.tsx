'use client';

import React, { useState, useEffect } from 'react';
import { evaluateToolSpend, UserToolInput, AuditRecommendation } from '../utils/auditEngine';

export default function SpendForm() {
  const [teamSize, setTeamSize] = useState<number>(5);
  const [useCase, setUseCase] = useState<string>('coding');
  
  // Tools state
  const [cursorSeats, setCursorSeats] = useState<number>(5);
  const [cursorPlan, setCursorPlan] = useState<string>('pro');
  const [cursorSpend, setCursorSpend] = useState<number>(100);

  const [copilotSeats, setCopilotSeats] = useState<number>(5);
  const [copilotPlan, setCopilotPlan] = useState<string>('individual');
  const [copilotSpend, setCopilotSpend] = useState<number>(50);

  // Results state
  const [results, setResults] = useState<AuditRecommendation[]>([]);
  const [totalSavings, setTotalSavings] = useState<number>(0);

  // Load from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem('ai_spend_audit_data');
    if (saved) {
      try {
        const data = JSON.parse(saved);
        setTeamSize(data.teamSize || 5);
        setUseCase(data.useCase || 'coding');
        setCursorSeats(data.cursorSeats || 5);
        setCursorPlan(data.cursorPlan || 'pro');
        setCursorSpend(data.cursorSpend || 100);
        setCopilotSeats(data.copilotSeats || 5);
        setCopilotPlan(data.copilotPlan || 'individual');
        setCopilotSpend(data.copilotSpend || 50);
      } catch (e) {
        console.error(e);
      }
    }
  }, []);

  const handleAudit = () => {
    const cursorInput: UserToolInput = {
      toolId: 'cursor',
      planId: cursorPlan,
      seats: Number(cursorSeats),
      monthlySpend: Number(cursorSpend),
    };

    const copilotInput: UserToolInput = {
      toolId: 'copilot',
      planId: copilotPlan,
      seats: Number(copilotSeats),
      monthlySpend: Number(copilotSpend),
    };

    const cursorResult = evaluateToolSpend(cursorInput);
    const copilotResult = evaluateToolSpend(copilotInput);

    const allResults = [cursorResult, copilotResult];
    setResults(allResults);

    const savings = allResults.reduce((acc, curr) => acc + curr.monthlySavings, 0);
    setTotalSavings(savings);

    // Save to localStorage
    localStorage.setItem('ai_spend_audit_data', JSON.stringify({
      teamSize, useCase, cursorSeats, cursorPlan, cursorSpend, copilotSeats, copilotPlan, copilotSpend
    }));
  };

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-neutral-300 mb-1">Team Size</label>
          <input type="number" value={teamSize} onChange={(e) => setTeamSize(Number(e.target.value))} className="w-full bg-neutral-800 border border-neutral-700 rounded p-2 text-white" />
        </div>
        <div>
          <label className="block text-sm font-medium text-neutral-300 mb-1">Primary Use Case</label>
          <select value={useCase} onChange={(e) => setUseCase(e.target.value)} className="w-full bg-neutral-800 border border-neutral-700 rounded p-2 text-white">
            <option value="coding">Coding / Development</option>
            <option value="writing">Content Writing</option>
            <option value="data">Data Analysis</option>
            <option value="mixed">Mixed Usage</option>
          </select>
        </div>
      </div>

      <div className="border-t border-neutral-800 pt-4 space-y-4">
        <h3 className="text-lg font-semibold text-blue-400">1. Cursor Configuration</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm text-neutral-400 mb-1">Plan Tier</label>
            <select value={cursorPlan} onChange={(e) => setCursorPlan(e.target.value)} className="w-full bg-neutral-800 border border-neutral-700 rounded p-2 text-white">
              <option value="hobby">Hobby (Free)</option>
              <option value="pro">Pro ($20/mo)</option>
              <option value="business">Business ($40/mo)</option>
            </select>
          </div>
          <div>
            <label className="block text-sm text-neutral-400 mb-1">Seats Used</label>
            <input type="number" value={cursorSeats} onChange={(e) => setCursorSeats(Number(e.target.value))} className="w-full bg-neutral-800 border border-neutral-700 rounded p-2 text-white" />
          </div>
          <div>
            <label className="block text-sm text-neutral-400 mb-1">Current Monthly Spend ($)</label>
            <input type="number" value={cursorSpend} onChange={(e) => setCursorSpend(Number(e.target.value))} className="w-full bg-neutral-800 border border-neutral-700 rounded p-2 text-white" />
          </div>
        </div>
      </div>

      <div className="border-t border-neutral-800 pt-4 space-y-4">
        <h3 className="text-lg font-semibold text-emerald-400">2. GitHub Copilot Configuration</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm text-neutral-400 mb-1">Plan Tier</label>
            <select value={copilotPlan} onChange={(e) => setCopilotPlan(e.target.value)} className="w-full bg-neutral-800 border border-neutral-700 rounded p-2 text-white">
              <option value="individual">Individual ($10/mo)</option>
              <option value="business">Business ($19/mo)</option>
              <option value="enterprise">Enterprise ($39/mo)</option>
            </select>
          </div>
          <div>
            <label className="block text-sm text-neutral-400 mb-1">Seats Used</label>
            <input type="number" value={copilotSeats} onChange={(e) => setCopilotSeats(Number(e.target.value))} className="w-full bg-neutral-800 border border-neutral-700 rounded p-2 text-white" />
          </div>
          <div>
            <label className="block text-sm text-neutral-400 mb-1">Current Monthly Spend ($)</label>
            <input type="number" value={copilotSpend} onChange={(e) => setCopilotSpend(Number(e.target.value))} className="w-full bg-neutral-800 border border-neutral-700 rounded p-2 text-white" />
          </div>
        </div>
      </div>

      <button onClick={handleAudit} className="w-full bg-gradient-to-r from-blue-500 to-emerald-500 text-white font-bold py-3 px-4 rounded-lg hover:opacity-90 transition">
        Evaluate Spend & Run Audit
      </button>

      {results.length > 0 && (
        <div className="mt-8 border-t border-neutral-800 pt-6 space-y-6">
          <div className="p-4 bg-neutral-950 border border-neutral-800 rounded-lg text-center">
            <p className="text-sm text-neutral-400 uppercase tracking-wider">Total Monthly Savings</p>
            <p className="text-4xl font-black text-emerald-400">${totalSavings} / mo</p>
            <p className="text-sm text-neutral-500 mt-1">Annual Savings: ${totalSavings * 12} / yr</p>
          </div>

          <div className="space-y-4">
            <h4 className="text-md font-bold text-neutral-200">Per-Tool Audit Breakdown</h4>
            {results.map((res, idx) => (
              <div key={idx} className="p-4 bg-neutral-800/50 border border-neutral-800 rounded-lg space-y-2">
                <div className="flex justify-between items-center">
                  <span className="font-semibold text-white uppercase text-sm tracking-wide">{res.toolId}</span>
                  <span className={`px-2 py-1 rounded text-xs font-bold ${res.monthlySavings > 0 ? 'bg-red-950 text-red-400 border border-red-900' : 'bg-neutral-900 text-neutral-400'}`}>
                    {res.recommendedAction}
                  </span>
                </div>
                <p className="text-sm text-neutral-300">{res.reason}</p>
                {res.monthlySavings > 0 && (
                  <p className="text-xs text-emerald-400 font-medium">Potential Monthly Savings: ${res.monthlySavings}/mo</p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}