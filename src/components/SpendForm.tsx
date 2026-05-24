'use client';

import React, { useState } from 'react';
import { evaluateToolSpend, AuditRecommendation } from '../utils/auditEngine';
import { AlertTriangle, CheckCircle, TrendingDown, DollarSign } from 'lucide-react';

export default function SpendForm() {
  const [teamSize, setTeamSize] = useState<number>(5);
  const [useCase, setUseCase] = useState<string>('coding');
  
  const [tools, setTools] = useState({
    cursor: { plan: 'pro', seats: 5, spend: 100 },
    copilot: { plan: 'individual', seats: 5, spend: 50 },
    claude: { plan: 'pro', seats: 5, spend: 100 },
    chatgpt: { plan: 'plus', seats: 5, spend: 100 },
    windsurf: { plan: 'free', seats: 5, spend: 0 },
  });

  const [apiSpend, setApiSpend] = useState<number>(150);
  const [results, setResults] = useState<AuditRecommendation[]>([]);
  const [totalSavings, setTotalSavings] = useState<number>(0);
  const [totalCurrentSpend, setTotalCurrentSpend] = useState<number>(0);

  const handleInputChange = (toolId: string, field: string, value: any) => {
    setTools(prev => ({
      ...prev,
      [toolId]: { ...prev[toolId as keyof typeof prev], [field]: value }
    }));
  };

  const handleAudit = () => {
    const auditResults: AuditRecommendation[] = [];
    let currentTotal = apiSpend;
    
    Object.keys(tools).forEach(toolId => {
      const toolData = tools[toolId as keyof typeof tools];
      currentTotal += Number(toolData.spend);
      const res = evaluateToolSpend({
        toolId,
        planId: toolData.plan,
        seats: Number(toolData.seats),
        monthlySpend: Number(toolData.spend),
      });
      auditResults.push(res);
    });

    setResults(auditResults);
    setTotalCurrentSpend(currentTotal);
    const savings = auditResults.reduce((acc, curr) => acc + curr.monthlySavings, 0);
    setTotalSavings(savings);
  };

  return (
    <div className="space-y-8 text-white">
      {/* Input Rows */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-neutral-300 mb-1">Startup Team Size</label>
          <input type="number" value={teamSize} onChange={(e) => setTeamSize(Number(e.target.value))} className="w-full bg-neutral-800 border border-neutral-700 rounded p-2 text-white text-sm focus:border-indigo-500" />
        </div>
        <div>
          <label className="block text-sm font-medium text-neutral-300 mb-1">Primary Use Case</label>
          <select value={useCase} onChange={(e) => setUseCase(e.target.value)} className="w-full bg-neutral-800 border border-neutral-700 rounded p-2 text-white text-sm focus:border-indigo-500">
            <option value="coding">Coding / AI Engineering</option>
            <option value="writing">Content Marketing / Writing</option>
            <option value="mixed">Mixed Operations</option>
          </select>
        </div>
      </div>

      {/* Tool Inputs */}
      <div className="space-y-4 border-t border-neutral-800 pt-6">
        <h3 className="text-sm font-bold text-indigo-400 uppercase tracking-wider">Configure AI Licenses</h3>
        
        {Object.keys(tools).map((toolId) => (
          <div key={toolId} className="p-4 bg-neutral-900/50 border border-neutral-800 rounded-xl grid grid-cols-1 md:grid-cols-4 gap-4 items-center">
            <span className="font-bold text-neutral-200 capitalize text-sm">{toolId}</span>
            <select 
              value={tools[toolId as keyof typeof tools].plan} 
              onChange={(e) => handleInputChange(toolId, 'plan', e.target.value)}
              className="bg-neutral-800 border border-neutral-700 rounded p-1.5 text-white text-xs"
            >
              {toolId === 'cursor' && (<><option value="hobby">Hobby</option><option value="pro">Pro</option><option value="business">Business</option></>)}
              {toolId === 'copilot' && (<><option value="individual">Individual</option><option value="business">Business</option><option value="enterprise">Enterprise</option></>)}
              {toolId === 'claude' && (<><option value="free">Free</option><option value="pro">Pro</option><option value="team">Team</option><option value="enterprise">Enterprise</option></>)}
              {toolId === 'chatgpt' && (<><option value="plus">Plus</option><option value="team">Team</option><option value="enterprise">Enterprise</option></>)}
              {toolId === 'windsurf' && (<><option value="free">Free</option><option value="pro">Pro</option></>)}
            </select>
            <input type="number" placeholder="Seats" value={tools[toolId as keyof typeof tools].seats} onChange={(e) => handleInputChange(toolId, 'seats', e.target.value)} className="bg-neutral-800 border border-neutral-700 rounded p-1.5 text-white text-xs text-center" />
            <input type="number" placeholder="Spend ($)" value={tools[toolId as keyof typeof tools].spend} onChange={(e) => handleInputChange(toolId, 'spend', e.target.value)} className="bg-neutral-800 border border-neutral-700 rounded p-1.5 text-white text-xs text-center" />
          </div>
        ))}
      </div>

      <div className="border-t border-neutral-800 pt-4">
        <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2">OpenAI / Anthropic API Direct Spend ($)</label>
        <input type="number" value={apiSpend} onChange={(e) => setApiSpend(Number(e.target.value))} className="w-full bg-neutral-800 border border-neutral-700 rounded p-2 text-white text-sm" />
      </div>

      <button onClick={handleAudit} className="w-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 text-white font-bold py-3 px-4 rounded-xl hover:opacity-90 transition shadow-lg tracking-wide uppercase text-sm">
        Run Enterprise AI Spend Audit
      </button>

      {/* Charts & Analytical UI Breakdown */}
      {results.length > 0 && (
        <div className="mt-8 border-t border-neutral-800 pt-6 space-y-6">
          <div className="p-6 bg-neutral-900 border border-neutral-800 rounded-2xl grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
            <div className="space-y-2 text-center md:text-left">
              <p className="text-xs text-neutral-400 uppercase tracking-wider">Audit Summary</p>
              <div className="flex items-center justify-center md:justify-start gap-2 text-emerald-400">
                <TrendingDown className="w-6 h-6" />
                <span className="text-3xl font-black">${totalSavings} / mo Saved</span>
              </div>
              <p className="text-xs text-neutral-500">Annualized Savings Potential: ${totalSavings * 12} / yr</p>
            </div>
            
            {/* Visual Budget Bar Chart Representation */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs text-neutral-400">
                <span>Optimized Spend: ${totalCurrentSpend - totalSavings}</span>
                <span>Current Spend: ${totalCurrentSpend}</span>
              </div>
              <div className="w-full bg-neutral-800 h-4 rounded-full overflow-hidden border border-neutral-700">
                <div 
                  className="bg-gradient-to-r from-emerald-500 to-teal-400 h-full transition-all duration-500"
                  style={{ width: `${Math.max(15, ((totalCurrentSpend - totalSavings) / totalCurrentSpend) * 100)}%` }}
                ></div>
              </div>
            </div>
          </div>

          {/* Breakdown cards */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-neutral-400 uppercase tracking-wider">Detailed Optimization Breakdown</h4>
            {results.map((res, idx) => (
              <div key={idx} className="p-4 bg-neutral-900/40 border border-neutral-800 rounded-xl flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="flex items-start gap-3">
                  {res.monthlySavings > 0 ? (
                    <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                  ) : (
                    <CheckCircle className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                  )}
                  <div>
                    <span className="text-xs font-bold text-white uppercase tracking-wide bg-neutral-800 px-2 py-0.5 rounded mr-2">{res.toolId}</span>
                    <p className="text-xs text-neutral-400 mt-2">{res.reason}</p>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <span className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded mb-1 ${res.monthlySavings > 0 ? 'bg-amber-950 text-amber-400 border border-amber-900' : 'bg-neutral-950 text-neutral-500'}`}>
                    {res.recommendedAction}
                  </span>
                  {res.monthlySavings > 0 && <p className="text-xs font-bold text-emerald-400 mt-1">Save ${res.monthlySavings}/mo</p>}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}