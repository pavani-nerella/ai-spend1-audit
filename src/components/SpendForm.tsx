'use client';

import React, { useState, useRef } from 'react';
import { createClient } from '@supabase/supabase-js';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend, PieChart, Pie, Cell } from 'recharts';

// Supabase Configuration
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
const supabase = createClient(supabaseUrl, supabaseAnonKey);

const UNSUPPORTED_COLOR = /lab\(|oklch\(|lch\(|color-mix\(/i;
const COLOR_PROPS = [
  'color',
  'background-color',
  'border-color',
  'border-top-color',
  'border-right-color',
  'border-bottom-color',
  'border-left-color',
  'outline-color',
  'fill',
  'stroke',
] as const;

function resolveColorToRgb(color: string, doc: Document): string {
  if (!color || !UNSUPPORTED_COLOR.test(color)) return color;
  try {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = doc.createElementNS(ns, 'svg');
    svg.setAttribute('width', '0');
    svg.setAttribute('height', '0');
    svg.style.cssText = 'position:absolute;visibility:hidden;pointer-events:none';
    const shape = doc.createElementNS(ns, 'rect');
    shape.setAttribute('fill', color.trim());
    svg.appendChild(shape);
    doc.body.appendChild(svg);
    const resolved = doc.defaultView?.getComputedStyle(shape).fill ?? '';
    doc.body.removeChild(svg);
    if (resolved && !UNSUPPORTED_COLOR.test(resolved)) return resolved;
  } catch {
    /* use fallback */
  }
  return '#71717a';
}

function sanitizeUnsupportedColors(root: ParentNode, doc: Document) {
  const view = doc.defaultView;
  if (!view) return;

  const nodes: Element[] = root instanceof Element ? [root] : [];
  root.querySelectorAll('*').forEach((n) => nodes.push(n));

  nodes.forEach((node) => {
    if (!(node instanceof HTMLElement) && !(node instanceof SVGElement)) return;
    const el = node as HTMLElement | SVGElement;
    const computed = view.getComputedStyle(el);

    COLOR_PROPS.forEach((prop) => {
      const value = computed.getPropertyValue(prop);
      if (!value || !UNSUPPORTED_COLOR.test(value)) return;
      const rgb = resolveColorToRgb(value, doc);
      if (el instanceof HTMLElement) {
        el.style.setProperty(prop, rgb, 'important');
      } else if (prop === 'fill' || prop === 'stroke') {
        el.setAttribute(prop, rgb);
      }
    });

    ['fill', 'stroke'].forEach((attr) => {
      const attrVal = el.getAttribute(attr);
      if (attrVal && UNSUPPORTED_COLOR.test(attrVal)) {
        el.setAttribute(attr, resolveColorToRgb(attrVal, doc));
      }
    });
  });
}

function prepareCloneForCapture(clone: HTMLElement) {
  const PDF_WIDTH = 1050;
  clone.style.cssText = [
    'position:fixed',
    'left:-10000px',
    'top:0',
    `width:${PDF_WIDTH}px`,
    'z-index:-1',
    'pointer-events:none',
  ].join(';');

  clone.querySelectorAll('.h-64').forEach((container) => {
    const html = container as HTMLElement;
    html.style.height = '256px';
    html.style.minHeight = '256px';
    html.style.width = '100%';
  });

  clone.querySelectorAll('.recharts-responsive-container').forEach((container) => {
    const html = container as HTMLElement;
    html.style.width = '100%';
    html.style.height = '256px';
  });
}

export default function SpendForm() {
  // Authentication & View Management
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isSignUpToggle, setIsSignUpToggle] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authSuccess, setAuthSuccess] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

  // Spend Tracking Inputs (8 Diverse AI Channels)
  const [teamSize, setTeamSize] = useState(5);
  const [currency, setCurrency] = useState('USD');
  
  const [cloudSpend, setCloudSpend] = useState(500);         // 1. Claude / AWS
  const [copilotSpend, setCopilotSpend] = useState(200);     // 2. GitHub Copilot
  const [cursorSpend, setCursorSpend] = useState(125);       // 3. Cursor IDE
  const [chatgptSpend, setChatgptSpend] = useState(150);     // 4. ChatGPT Plus/API
  const [midjourneySpend, setMidjourneySpend] = useState(60); // 5. Midjourney
  const [v0Spend, setV0Spend] = useState(80);                // 6. v0 by Vercel
  const [linearSpend, setLinearSpend] = useState(90);        // 7. Linear AI
  const [notionSpend, setNotionSpend] = useState(50);        // 8. Notion AI

  // Engine Output State
  const [auditData, setAuditData] = useState<any>(null);
  const reportRef = useRef<HTMLDivElement>(null);

  const currencySymbols: { [key: string]: string } = {
    USD: '$', EUR: '€', GBP: '£', INR: '₹'
  };

  // --- SUPABASE AUTH ENGINE ---
  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthSuccess('');
    setIsLoading(true);

    try {
      if (isSignUpToggle) {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
        });
        if (error) throw error;
        if (data?.user) {
          setAuthSuccess('Account created successfully! You can now switch to Sign In.');
          setIsSignUpToggle(false);
        }
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;
        if (data?.user) setIsLoggedIn(true);
      }
    } catch (err: any) {
      setAuthError(err.message || 'Authentication failed. Please check your credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setIsLoggedIn(false);
    setAuditData(null);
    setEmail('');
    setPassword('');
  };

  // --- COGNITIVE 8-NODE AI AUDIT CALCULATOR ---
  const handleRunAudit = async () => {
    setIsLoading(true);
    
    const total = 
      cloudSpend + copilotSpend + cursorSpend + chatgptSpend + 
      midjourneySpend + v0Spend + linearSpend + notionSpend;
    
    const potentialSavings = Math.round(total * 0.35); 
    const optimizedTotal = total - potentialSavings;

    const results = {
      totalSpend: total,
      potentialSavings: potentialSavings,
      optimizedTotal: optimizedTotal,
      breakdown: [
        { name: 'Claude', Current: cloudSpend, Optimized: Math.round(cloudSpend * 0.65) },
        { name: 'Copilot', Current: copilotSpend, Optimized: Math.round(copilotSpend * 0.60) },
        { name: 'Cursor', Current: cursorSpend, Optimized: Math.round(cursorSpend * 0.60) },
        { name: 'ChatGPT', Current: chatgptSpend, Optimized: Math.round(chatgptSpend * 0.70) },
        { name: 'Midjourney', Current: midjourneySpend, Optimized: Math.round(midjourneySpend * 0.55) },
        { name: 'v0 Vercel', Current: v0Spend, Optimized: Math.round(v0Spend * 0.65) },
        { name: 'Linear AI', Current: linearSpend, Optimized: Math.round(linearSpend * 0.70) },
        { name: 'Notion AI', Current: notionSpend, Optimized: Math.round(notionSpend * 0.60) },
      ],
      pieData: [
        { name: 'AI Optimized Savings', value: potentialSavings },
        { name: 'Efficient Workload', value: optimizedTotal }
      ]
    };

    setAuditData(results);

    try {
      await supabase.from('audit_logs').insert([
        {
          user_email: email || 'anonymous@domain.com',
          total_spend: total,
          potential_savings: potentialSavings,
          currency: currency,
        }
      ]);
    } catch (dbErr) {
      console.error('Database log failure:', dbErr);
    } finally {
      setIsLoading(false);
    }
  };

  // --- BULLETPROOF ZERO-CRASH PDF GENERATOR ---
  const handleDownloadPDF = async () => {
    if (!reportRef.current) return;
    setIsGenerating(true);

    let offScreenClone: HTMLElement | null = null;

    try {
      const html2canvas = (await import('html2canvas')).default;
      const { jsPDF } = await import('jspdf');

      const source = reportRef.current;
      offScreenClone = source.cloneNode(true) as HTMLElement;
      prepareCloneForCapture(offScreenClone);
      document.body.appendChild(offScreenClone);

      await new Promise<void>((resolve) => {
        requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
      });

      sanitizeUnsupportedColors(offScreenClone, document);

      const canvas = await html2canvas(offScreenClone, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#09090b',
        logging: false,
        width: 1050,
        windowWidth: 1050,
        onclone: (clonedDoc) => {
          const clonedReport =
            clonedDoc.getElementById('audit-pdf-report') ??
            (clonedDoc.body.firstElementChild as HTMLElement | null);
          if (!clonedReport) return;
          prepareCloneForCapture(clonedReport);
          sanitizeUnsupportedColors(clonedReport, clonedDoc);
        },
      });

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const imgWidth = 190;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;

      pdf.addImage(imgData, 'PNG', 10, 10, imgWidth, imgHeight);
      pdf.save('AI_Spend_Audit_Report.pdf');
    } catch (error) {
      console.error('PDF Generation failed:', error);
    } finally {
      offScreenClone?.remove();
      setIsGenerating(false);
    }
  };

  // --- SCREEN 1: AUTH GATEWAY ---
  if (!isLoggedIn) {
    return (
      <div className="flex min-h-[85vh] items-center justify-center px-4">
        <form onSubmit={handleAuth} className="w-full max-w-md space-y-6 rounded-2xl border border-zinc-800 bg-zinc-950 p-8 shadow-2xl">
          <div className="space-y-2 text-center">
            <h2 className="text-3xl font-extrabold tracking-tight text-white">
              {isSignUpToggle ? 'Create Workspace Account' : 'Secure Workspace Login'}
            </h2>
            <p className="text-sm text-zinc-400">
              {isSignUpToggle ? 'Sign up with any email to deploy audits' : 'Enter credentials to access your secure instance'}
            </p>
          </div>
          
          {authError && <div className="rounded-lg bg-red-950/40 p-3 text-center text-sm text-red-400 border border-red-900/50">{authError}</div>}
          {authSuccess && <div className="rounded-lg bg-emerald-950/40 p-3 text-center text-sm text-emerald-400 border border-emerald-900/50">{authSuccess}</div>}

          <div className="space-y-4">
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Email Address</label>
              <input
                type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
                className="mt-1 w-full rounded-xl border border-zinc-800 bg-zinc-900/40 px-4 py-3 text-white focus:border-blue-500 focus:outline-none"
                placeholder="name@domain.com"
              />
            </div>
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Password</label>
              <input
                type="password" required value={password} onChange={(e) => setPassword(e.target.value)}
                className="mt-1 w-full rounded-xl border border-zinc-800 bg-zinc-900/40 px-4 py-3 text-white focus:border-blue-500 focus:outline-none"
                placeholder="••••••••"
              />
            </div>
          </div>

          <button
            type="submit" disabled={isLoading}
            className="w-full rounded-xl bg-blue-600 py-3.5 font-bold text-white transition hover:bg-blue-500 disabled:opacity-50 cursor-pointer"
          >
            {isLoading ? 'PROCESSING...' : isSignUpToggle ? 'REGISTER NEW ACCOUNT' : 'SIGN IN TO DASHBOARD'}
          </button>

          <div className="text-center pt-2">
            <button
              type="button"
              onClick={() => {
                setIsSignUpToggle(!isSignUpToggle);
                setAuthError('');
                setAuthSuccess('');
              }}
              className="text-sm text-blue-400 hover:underline bg-transparent border-none cursor-pointer"
            >
              {isSignUpToggle ? 'Already have an account? Sign In' : 'Need a new account? Create one (Sign Up)'}
            </button>
          </div>
        </form>
      </div>
    );
  }

  // --- SCREEN 2: MAIN HUD ---
  return (
    <div className="mx-auto max-w-6xl space-y-10 px-4 py-8">
      {/* HEADER SECTION */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-zinc-800 pb-6">
        <div>
          <span className="rounded-full bg-blue-500/10 px-3 py-1 text-xs font-semibold text-blue-400 border border-blue-500/20">AI MANAGEMENT HUD</span>
          <h1 className="mt-2 text-4xl font-black tracking-tight text-white sm:text-5xl">AI Spend Audit</h1>
        </div>
        <div className="flex items-center gap-4 bg-zinc-900/30 p-3 rounded-xl border border-zinc-800/80">
          <div className="text-right">
            <p className="text-xs text-zinc-500">Active Profile Identity:</p>
            <p className="text-sm font-bold text-blue-400">{email}</p>
          </div>
          <button onClick={handleLogout} className="rounded-xl border border-zinc-700 bg-zinc-800/80 px-3 py-2 text-xs font-semibold text-zinc-300 hover:bg-zinc-700 cursor-pointer">
            Sign Out
          </button>
        </div>
      </div>

      <div className="grid gap-8 md:grid-cols-3">
        {/* INPUT FORM PANEL */}
        <div className="md:col-span-1 space-y-5 rounded-2xl border border-zinc-800 bg-zinc-950 p-6 shadow-xl">
          <h3 className="text-md font-bold text-white tracking-wide border-b border-zinc-800/60 pb-3">Audit Parameters</h3>
          
          <div>
            <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Startup Team Size ({teamSize} Seats)</label>
            <input type="range" min="1" max="100" value={teamSize} onChange={(e) => setTeamSize(Number(e.target.value))} className="h-2 w-full cursor-pointer rounded-lg bg-zinc-800 accent-blue-500 mt-2" />
          </div>

          <div>
            <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Currency Matrix</label>
            <select value={currency} onChange={(e) => setCurrency(e.target.value)} className="w-full rounded-xl border border-zinc-800 bg-zinc-900/60 px-3 py-2.5 text-white mt-1.5 focus:border-blue-500 focus:outline-none cursor-pointer">
              <option value="USD">USD ($)</option>
              <option value="INR">INR (₹)</option>
              <option value="EUR">EUR (€)</option>
              <option value="GBP">GBP (£)</option>
            </select>
          </div>

          {/* THE 8 AI CHANNELS INPUT STACK */}
          <div className="space-y-3 pt-2 max-h-[380px] overflow-y-auto pr-1 custom-scrollbar">
            <div>
              <label className="text-xs text-zinc-400 font-medium">1. Claude AI / AWS Platform</label>
              <input type="number" value={cloudSpend} onChange={(e) => setCloudSpend(Number(e.target.value))} className="w-full rounded-xl border border-zinc-800 bg-zinc-900/40 px-3 py-1.5 text-white mt-0.5 text-sm" />
            </div>
            <div>
              <label className="text-xs text-zinc-400 font-medium">2. GitHub Copilot Subscriptions</label>
              <input type="number" value={copilotSpend} onChange={(e) => setCopilotSpend(Number(e.target.value))} className="w-full rounded-xl border border-zinc-800 bg-zinc-900/40 px-3 py-1.5 text-white mt-0.5 text-sm" />
            </div>
            <div>
              <label className="text-xs text-zinc-400 font-medium">3. Cursor IDE Enterprise</label>
              <input type="number" value={cursorSpend} onChange={(e) => setCursorSpend(Number(e.target.value))} className="w-full rounded-xl border border-zinc-800 bg-zinc-900/40 px-3 py-1.5 text-white mt-0.5 text-sm" />
            </div>
            <div>
              <label className="text-xs text-zinc-400 font-medium">4. ChatGPT Plus / API Logs</label>
              <input type="number" value={chatgptSpend} onChange={(e) => setChatgptSpend(Number(e.target.value))} className="w-full rounded-xl border border-zinc-800 bg-zinc-900/40 px-3 py-1.5 text-white mt-0.5 text-sm" />
            </div>
            <div>
              <label className="text-xs text-zinc-400 font-medium">5. Midjourney Design Hub</label>
              <input type="number" value={midjourneySpend} onChange={(e) => setMidjourneySpend(Number(e.target.value))} className="w-full rounded-xl border border-zinc-800 bg-zinc-900/40 px-3 py-1.5 text-white mt-0.5 text-sm" />
            </div>
            <div>
              <label className="text-xs text-zinc-400 font-medium">6. v0 by Vercel Premium</label>
              <input type="number" value={v0Spend} onChange={(e) => setV0Spend(Number(e.target.value))} className="w-full rounded-xl border border-zinc-800 bg-zinc-900/40 px-3 py-1.5 text-white mt-0.5 text-sm" />
            </div>
            <div>
              <label className="text-xs text-zinc-400 font-medium">7. Linear AI Project Tracker</label>
              <input type="number" value={linearSpend} onChange={(e) => setLinearSpend(Number(e.target.value))} className="w-full rounded-xl border border-zinc-800 bg-zinc-900/40 px-3 py-1.5 text-white mt-0.5 text-sm" />
            </div>
            <div>
              <label className="text-xs text-zinc-400 font-medium">8. Notion AI Workspace Engine</label>
              <input type="number" value={notionSpend} onChange={(e) => setNotionSpend(Number(e.target.value))} className="w-full rounded-xl border border-zinc-800 bg-zinc-900/40 px-3 py-1.5 text-white mt-0.5 text-sm" />
            </div>
          </div>

          <button onClick={handleRunAudit} disabled={isLoading} className="w-full mt-2 rounded-xl bg-blue-600 py-3.5 font-bold text-white shadow-lg hover:bg-blue-500 disabled:opacity-50 cursor-pointer">
            {isLoading ? 'PROCESSING LOGS...' : 'RUN Enterprise AUDIT'}
          </button>
        </div>

        {/* METRICS & REPORT OUTPUT PANEL */}
        <div className="md:col-span-2 space-y-6">
          {auditData ? (
            <div className="space-y-6">
              <div className="flex justify-end">
                <button onClick={handleDownloadPDF} disabled={isGenerating} className="rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white shadow hover:bg-emerald-500 cursor-pointer">
                  {isGenerating ? 'GENERATING PDF...' : 'Download Report Summary (PDF)'}
                </button>
              </div>

              {/* PDF Target Block - Headings optimized to not repeat main page title */}
              <div id="audit-pdf-report" ref={reportRef} className="rounded-2xl border border-zinc-800 bg-zinc-950 p-8 space-y-8 text-white shadow-2xl">
                <div className="text-center border-b border-zinc-800 pb-5">
                  <h2 className="text-xl font-black uppercase tracking-widest text-zinc-100">COST OPTIMIZATION ASSESSMENT REPORT</h2>
                  <p className="text-xs text-zinc-500 mt-1.5">Authorized Instance Context: {email} | Target Architecture: {teamSize} Workstations</p>
                </div>

                <div className="grid grid-cols-3 gap-4 text-center">
                  <div className="rounded-xl bg-zinc-900/30 p-4 border border-zinc-800/70">
                    <p className="text-xs text-zinc-500 uppercase font-bold tracking-wide">Target Budget</p>
                    <p className="text-xl font-black text-zinc-200 mt-1">{currencySymbols[currency]}{auditData.optimizedTotal} <span className="text-xs font-normal text-zinc-600">/mo</span></p>
                  </div>
                  <div className="rounded-xl bg-blue-950/20 p-4 border border-blue-900/30">
                    <p className="text-xs text-blue-400 uppercase font-black tracking-widest">Optimized Savings</p>
                    <p className="text-2xl font-black text-emerald-400 mt-0.5">-{currencySymbols[currency]}{auditData.potentialSavings} <span className="text-xs font-normal">/ mo</span></p>
                  </div>
                  <div className="rounded-xl bg-zinc-900/30 p-4 border border-zinc-800/70">
                    <p className="text-xs text-zinc-500 uppercase font-bold tracking-wide">Gross Baseline</p>
                    <p className="text-xl font-black text-zinc-400 mt-1">{currencySymbols[currency]}{auditData.totalSpend} <span className="text-xs font-normal text-zinc-600">/mo</span></p>
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-8 items-center">
                  <div className="space-y-3">
                    <p className="text-xs font-bold uppercase text-zinc-500 tracking-wider text-center">8-Node AI Channel Breakdown</p>
                    <div className="h-64 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={auditData.breakdown} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                          <XAxis dataKey="name" tick={{ fill: '#a1a1aa', fontSize: 9 }} axisLine={false} tickLine={false} />
                          <YAxis tick={{ fill: '#a1a1aa', fontSize: 11 }} axisLine={false} tickLine={false} />
                          <Tooltip contentStyle={{ backgroundColor: '#09090b', borderColor: '#27272a', borderRadius: '8px', color: '#fff' }} />
                          <Legend wrapperStyle={{ fontSize: 11, paddingTop: 12 }} />
                          <Bar dataKey="Current" fill="#ef4444" radius={[4, 4, 0, 0]} isAnimationActive={false} />
                          <Bar dataKey="Optimized" fill="#10b981" radius={[4, 4, 0, 0]} isAnimationActive={false} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <p className="text-xs font-bold uppercase text-zinc-500 tracking-wider text-center">Efficiency Allocation Mix</p>
                    <div className="h-64 w-full flex items-center justify-center">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie data={auditData.pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={78} paddingAngle={4} dataKey="value" isAnimationActive={false}>
                            <Cell fill="#ef4444" stroke="#09090b" strokeWidth={2} />
                            <Cell fill="#10b981" stroke="#09090b" strokeWidth={2} />
                          </Pie>
                          <Tooltip contentStyle={{ backgroundColor: '#09090b', borderColor: '#27272a', borderRadius: '8px', color: '#fff' }} />
                          <Legend wrapperStyle={{ fontSize: 11 }} />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex h-full min-h-[420px] flex-col items-center justify-center rounded-2xl border-2 border-dashed border-zinc-800/80 bg-zinc-950/20 p-8 text-center">
              <div className="rounded-2xl bg-zinc-900/60 p-4 border border-zinc-800 text-xl">📊</div>
              <h3 className="mt-4 text-lg font-bold text-zinc-200">System Ready for Audit</h3>
              <p className="mt-2 max-w-sm text-sm text-zinc-500">Configure your resource allocation nodes within the parameter interface block and click run.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}