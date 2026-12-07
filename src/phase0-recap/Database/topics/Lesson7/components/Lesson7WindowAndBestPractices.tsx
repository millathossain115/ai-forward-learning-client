'use client';

import React, { useState, useEffect } from 'react';
import { Sparkles, ShieldCheck, TrendingUp, Maximize2, X, Copy, Check } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import DualText from '@/components/DualText';
import { STUDENTS_DATA, DEPT_AVERAGES } from '../types';

export default function Lesson7WindowAndBestPractices() {
  const { language } = useLanguage();
  const [windowDemoMode, setWindowDemoMode] = useState<'window' | 'groupby'>('window');
  const [hasRankingTies, setHasRankingTies] = useState<boolean>(false);
  const [advWindowTab, setAdvWindowTab] = useState<'topn' | 'lag' | 'running'>('topn');
  const [isWindowPopupOpen, setIsWindowPopupOpen] = useState<boolean>(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    if (!isWindowPopupOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsWindowPopupOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isWindowPopupOpen]);

  const handleCopy = (code: string, id: string) => {
    navigator.clipboard.writeText(code);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  const overVsGroupSql =
    windowDemoMode === 'window'
      ? `SELECT Name, Department, GPA,\n  AVG(GPA) OVER (PARTITION BY Department) AS Dept_Avg\nFROM Students;`
      : `SELECT Department, AVG(GPA) AS Dept_Avg\nFROM Students\nGROUP BY Department;`;

  const rankingSql = `SELECT Name, GPA,\n  ROW_NUMBER() OVER (ORDER BY GPA DESC) AS rn,\n  RANK() OVER (ORDER BY GPA DESC)       AS rnk,\n  DENSE_RANK() OVER (ORDER BY GPA DESC) AS drnk\nFROM Students;`;

  const advWindowSql =
    advWindowTab === 'topn'
      ? `WITH Ranked AS (\n  SELECT Name, Department, GPA,\n    ROW_NUMBER() OVER (\n      PARTITION BY Department ORDER BY GPA DESC\n    ) AS rn\n  FROM Students\n)\nSELECT Name, Department, GPA\nFROM Ranked WHERE rn = 1;`
      : advWindowTab === 'lag'
        ? `SELECT Name, Admission_Date, GPA,\n  LAG(GPA) OVER (ORDER BY Admission_Date) AS Prev_GPA,\n  ROUND(GPA - LAG(GPA) OVER (ORDER BY Admission_Date), 2) AS Delta\nFROM Students;`
        : `SELECT Name, Admission_Date, GPA,\n  ROUND(AVG(GPA) OVER (\n    ORDER BY Admission_Date\n    ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW\n  ), 2) AS Running_Avg_GPA\nFROM Students;`;

  return (
    <>
      {/* PART 14: WINDOW FUNCTIONS */}
      <section className="bg-[#0d1117] border border-white/[0.08] rounded-2xl p-6 space-y-5">
        <div className="flex items-center justify-between gap-3 border-b border-white/[0.08] pb-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-white/[0.04] text-zinc-300 border border-white/[0.08]">
              <Sparkles className="w-4 h-4 stroke-[1.5]" />
            </div>
            <div>
              <span className="text-[11px] font-mono text-zinc-400">
                {language === 'bn' ? 'পার্ট ১৪ • উইন্ডো ফাংশন' : 'Part 14 • Window Functions'}
              </span>
              <h2 className="text-lg font-semibold text-zinc-100 mt-0.5">
                <DualText
                  as="span"
                  en="Window Functions: OVER, PARTITION BY, RANK & DENSE_RANK"
                  bn="Window Functions: OVER, PARTITION BY, RANK ও DENSE_RANK"
                />
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsWindowPopupOpen(true)}
            title={language === 'bn' ? 'পপ-আপ ভিউ' : 'Open Popup View'}
            className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#131824] hover:bg-[#1a2130] border border-white/[0.08] text-[11px] font-mono text-zinc-300 hover:text-cyan-300 transition-colors cursor-pointer shrink-0"
          >
            <Maximize2 className="w-3 h-3 stroke-[1.5]" />
            <span>{language === 'bn' ? 'পপ-আপ' : 'Pop-up'}</span>
          </button>
        </div>

        <DualText
          as="p"
          className="text-xs text-zinc-400 leading-relaxed font-sans"
          en="Unlike GROUP BY (which collapses multiple rows into one summary row), Window Functions compute aggregates across related rows while preserving every individual row."
          bn="GROUP BY যেমন একাধিক সারিকে ভেঙে একটি সামারি সারিতে পরিণত করে, Window Functions তা করে না—বরং প্রতিটি ব্যক্তিগত সারি অক্ষুণ্ণ রেখেই গ্রুপভিত্তিক হিসাব দেখায়।"
        />

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setWindowDemoMode('window')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-mono font-medium cursor-pointer transition-colors ${
              windowDemoMode === 'window'
                ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/40'
                : 'bg-[#131824] text-zinc-400 hover:text-zinc-100 border border-white/[0.08]'
            }`}
          >
            Window: OVER (PARTITION BY Department)
          </button>
          <button
            type="button"
            onClick={() => setWindowDemoMode('groupby')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-mono font-medium cursor-pointer transition-colors ${
              windowDemoMode === 'groupby'
                ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/40'
                : 'bg-[#131824] text-zinc-400 hover:text-zinc-100 border border-white/[0.08]'
            }`}
          >
            Traditional GROUP BY Department
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 items-stretch">
          <div className="relative">
            <button
              type="button"
              onClick={() => handleCopy(overVsGroupSql, 'over')}
              className="absolute top-2.5 right-2.5 px-2 py-1 rounded bg-[#131824] hover:bg-white/[0.06] border border-white/[0.08] text-zinc-300 text-[10px] font-mono flex items-center gap-1 cursor-pointer"
            >
              {copiedId === 'over' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
              <span>{copiedId === 'over' ? 'Copied' : 'Copy'}</span>
            </button>
            <pre className="p-3.5 h-full rounded-xl bg-[#0a0d14] border border-white/[0.08] text-xs font-mono text-emerald-400 overflow-x-auto flex items-center">
              {overVsGroupSql}
            </pre>
          </div>

          <div className="overflow-x-auto rounded-xl border border-white/[0.08] bg-[#0a0d14]">
            {windowDemoMode === 'window' ? (
              <table className="w-full text-xs text-left">
                <thead className="bg-[#131824] text-zinc-300 font-mono border-b border-white/[0.08]">
                  <tr>
                    <th className="py-2 px-3">Name</th>
                    <th className="py-2 px-3">Department</th>
                    <th className="py-2 px-3">GPA</th>
                    <th className="py-2 px-3 text-cyan-300">Dept_Avg (Preserves Row)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.05] font-sans tabular-nums">
                  {STUDENTS_DATA.map(s => (
                    <tr key={s.id} className="hover:bg-white/[0.02]">
                      <td className="py-1.5 px-3 text-zinc-100 font-medium">{s.name}</td>
                      <td className="py-1.5 px-3 font-mono text-zinc-300">{s.dept}</td>
                      <td className="py-1.5 px-3 font-mono text-emerald-400 font-medium">{s.gpa.toFixed(2)}</td>
                      <td className="py-1.5 px-3 font-mono text-cyan-300 font-medium">
                        {DEPT_AVERAGES[s.dept].toFixed(4)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <table className="w-full text-xs text-left">
                <thead className="bg-[#131824] text-zinc-300 font-mono border-b border-white/[0.08]">
                  <tr>
                    <th className="py-2 px-3">Department</th>
                    <th className="py-2 px-3 text-amber-300">Dept_Avg (Collapsed Rows)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.05] font-sans tabular-nums">
                  {Object.entries(DEPT_AVERAGES).map(([dept, avg]) => (
                    <tr key={dept} className="hover:bg-white/[0.02]">
                      <td className="py-2 px-3 font-mono font-medium text-zinc-100">{dept}</td>
                      <td className="py-2 px-3 font-mono text-amber-300 font-medium">{avg.toFixed(4)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        <div className="space-y-3 pt-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-mono font-medium text-zinc-300">
              <DualText
                as="span"
                en="Ranking Functions: ROW_NUMBER() vs RANK() vs DENSE_RANK()"
                bn="র‍্যাংকিং ফাংশন: ROW_NUMBER() বনাম RANK() বনাম DENSE_RANK()"
              />
            </span>
            <button
              type="button"
              onClick={() => setHasRankingTies(!hasRankingTies)}
              className="px-3 py-1.5 rounded-lg bg-[#131824] hover:bg-[#1a2130] text-xs font-mono text-cyan-300 border border-white/[0.08] cursor-pointer transition-colors"
            >
              {hasRankingTies
                ? (language === 'bn' ? 'স্বাভাবিক GPA দেখুন' : 'View Distinct GPAs')
                : (language === 'bn' ? 'সমান GPA সিমুলেট করুন (দুটি 3.90)' : 'Simulate Tied GPAs (Two 3.90s)')}
            </button>
          </div>

          <pre className="p-3 rounded-xl bg-[#0a0d14] border border-white/[0.06] text-xs font-mono text-emerald-400 overflow-x-auto">
            {rankingSql}
          </pre>

          <div className="overflow-x-auto rounded-xl border border-white/[0.08] bg-[#0a0d14]">
            <table className="w-full text-xs text-left">
              <thead className="bg-[#131824] text-zinc-300 font-mono border-b border-white/[0.08]">
                <tr>
                  <th className="py-2 px-3">Student</th>
                  <th className="py-2 px-3">GPA</th>
                  <th className="py-2 px-3 text-indigo-300">ROW_NUMBER()</th>
                  <th className="py-2 px-3 text-amber-300">RANK() (Gaps)</th>
                  <th className="py-2 px-3 text-emerald-300">DENSE_RANK() (No Gaps)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.05] font-mono tabular-nums">
                {hasRankingTies ? (
                  <>
                    <tr className="hover:bg-white/[0.02]">
                      <td className="py-2 px-3 font-sans text-zinc-100">Rahim</td>
                      <td className="py-2 px-3 text-emerald-400 font-medium">3.90 (Tied)</td>
                      <td className="py-2 px-3 text-indigo-300">1</td>
                      <td className="py-2 px-3 text-amber-300 font-bold">1</td>
                      <td className="py-2 px-3 text-emerald-300 font-bold">1</td>
                    </tr>
                    <tr className="hover:bg-white/[0.02]">
                      <td className="py-2 px-3 font-sans text-zinc-100">Karim</td>
                      <td className="py-2 px-3 text-emerald-400 font-medium">3.90 (Tied)</td>
                      <td className="py-2 px-3 text-indigo-300">2</td>
                      <td className="py-2 px-3 text-amber-300 font-bold">1</td>
                      <td className="py-2 px-3 text-emerald-300 font-bold">1</td>
                    </tr>
                    <tr className="hover:bg-white/[0.02]">
                      <td className="py-2 px-3 font-sans text-zinc-100">Sumaiya</td>
                      <td className="py-2 px-3 text-emerald-400 font-medium">3.70</td>
                      <td className="py-2 px-3 text-indigo-300">3</td>
                      <td className="py-2 px-3 text-amber-300 font-bold bg-amber-500/10">3 (Skipped 2)</td>
                      <td className="py-2 px-3 text-emerald-300 font-bold bg-emerald-500/10">2 (Continuous)</td>
                    </tr>
                  </>
                ) : (
                  STUDENTS_DATA.slice()
                    .sort((a, b) => b.gpa - a.gpa)
                    .map((s, idx) => (
                      <tr key={s.id} className="hover:bg-white/[0.02]">
                        <td className="py-2 px-3 font-sans text-zinc-100">{s.name}</td>
                        <td className="py-2 px-3 text-emerald-400 font-medium">{s.gpa.toFixed(2)}</td>
                        <td className="py-2 px-3 text-indigo-300">{idx + 1}</td>
                        <td className="py-2 px-3 text-amber-300">{idx + 1}</td>
                        <td className="py-2 px-3 text-emerald-300">{idx + 1}</td>
                      </tr>
                    ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Advanced Window Functions Lab: ROW_NUMBER Top-N, LAG/LEAD, Running Total */}
        <div className="p-4 rounded-xl bg-[#131824] border border-white/[0.08] space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <span className="text-xs font-mono font-medium text-purple-300 flex items-center gap-1.5">
              <TrendingUp className="w-4 h-4 stroke-[1.5]" />
              <DualText
                as="span"
                en="Interactive Window Lab: Top-N per Group, LAG/LEAD & Running Total"
                bn="ইন্টারঅ্যাক্টিভ উইন্ডো ল্যাব: Top-N, LAG/LEAD ও Running Total"
              />
            </span>
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: 'topn' as const, label: 'ROW_NUMBER() Top-1/Dept' },
                { id: 'lag' as const, label: 'LAG() / LEAD() Delta' },
                { id: 'running' as const, label: 'Running Avg / Sum' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setAdvWindowTab(t.id)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-mono font-medium cursor-pointer transition-colors ${
                    advWindowTab === t.id
                      ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/40'
                      : 'bg-[#0a0d14] text-zinc-400 hover:text-zinc-100 border border-white/[0.08]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 items-stretch">
            <div className="relative">
              <button
                type="button"
                onClick={() => handleCopy(advWindowSql, 'advwin')}
                className="absolute top-2.5 right-2.5 px-2 py-1 rounded bg-[#131824] hover:bg-white/[0.06] border border-white/[0.08] text-zinc-300 text-[10px] font-mono flex items-center gap-1 cursor-pointer"
              >
                {copiedId === 'advwin' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                <span>{copiedId === 'advwin' ? 'Copied' : 'Copy'}</span>
              </button>
              <pre className="p-3.5 h-full bg-[#0a0d14] border border-white/[0.06] rounded-lg text-[11px] font-mono text-emerald-400 overflow-x-auto flex items-center">
                {advWindowSql}
              </pre>
            </div>

            <div className="rounded-lg bg-[#0a0d14] border border-white/[0.08] overflow-hidden">
              {advWindowTab === 'topn' && (
                <table className="w-full text-[11px] font-mono text-left">
                  <thead className="bg-[#0d1117] text-cyan-300 border-b border-white/[0.08]">
                    <tr><th className="px-3 py-1.5">Name</th><th className="px-3 py-1.5">Department</th><th className="px-3 py-1.5">GPA</th></tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.05] text-zinc-200 tabular-nums">
                    <tr><td className="px-3 py-1.5 font-sans">Sumaiya</td><td className="px-3 py-1.5">CSE</td><td className="px-3 py-1.5 text-emerald-400">3.90</td></tr>
                    <tr><td className="px-3 py-1.5 font-sans">Ayesha</td><td className="px-3 py-1.5">BBA</td><td className="px-3 py-1.5 text-emerald-400">3.70</td></tr>
                    <tr><td className="px-3 py-1.5 font-sans">Nabila</td><td className="px-3 py-1.5">EEE</td><td className="px-3 py-1.5 text-emerald-400">3.20</td></tr>
                  </tbody>
                </table>
              )}
              {advWindowTab === 'lag' && (
                <table className="w-full text-[11px] font-mono text-left">
                  <thead className="bg-[#0d1117] text-cyan-300 border-b border-white/[0.08]">
                    <tr><th className="px-3 py-1.5">Name</th><th className="px-3 py-1.5">GPA</th><th className="px-3 py-1.5">Prev_GPA</th><th className="px-3 py-1.5">Delta</th></tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.05] text-zinc-200 tabular-nums">
                    {[...STUDENTS_DATA]
                      .sort((a, b) => a.admissionDate.localeCompare(b.admissionDate))
                      .map((s, i, arr) => {
                        const prev = i > 0 ? arr[i - 1].gpa : null;
                        const delta = prev !== null ? (s.gpa - prev).toFixed(2) : 'NULL';
                        return (
                          <tr key={s.id}>
                            <td className="px-3 py-1 font-sans">{s.name}</td>
                            <td className="px-3 py-1 text-emerald-400">{s.gpa.toFixed(2)}</td>
                            <td className="px-3 py-1 text-zinc-400">{prev !== null ? prev.toFixed(2) : 'NULL'}</td>
                            <td className={`px-3 py-1 font-bold ${delta.startsWith('-') ? 'text-rose-400' : 'text-cyan-300'}`}>
                              {delta !== 'NULL' && !delta.startsWith('-') ? `+${delta}` : delta}
                            </td>
                          </tr>
                        );
                      })}
                  </tbody>
                </table>
              )}
              {advWindowTab === 'running' && (
                <table className="w-full text-[11px] font-mono text-left">
                  <thead className="bg-[#0d1117] text-cyan-300 border-b border-white/[0.08]">
                    <tr><th className="px-3 py-1.5">Name</th><th className="px-3 py-1.5">Admission</th><th className="px-3 py-1.5">GPA</th><th className="px-3 py-1.5">Running_Avg</th></tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.05] text-zinc-200 tabular-nums">
                    {[...STUDENTS_DATA]
                      .sort((a, b) => a.admissionDate.localeCompare(b.admissionDate))
                      .map((s, i, arr) => {
                        const running = arr.slice(0, i + 1).reduce((acc, x) => acc + x.gpa, 0) / (i + 1);
                        return (
                          <tr key={s.id}>
                            <td className="px-3 py-1 font-sans">{s.name}</td>
                            <td className="px-3 py-1 text-zinc-400">{s.admissionDate}</td>
                            <td className="px-3 py-1 text-emerald-400">{s.gpa.toFixed(2)}</td>
                            <td className="px-3 py-1 text-purple-300 font-bold">{running.toFixed(2)}</td>
                          </tr>
                        );
                      })}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>

        {isWindowPopupOpen && (
          <div
            onClick={() => setIsWindowPopupOpen(false)}
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-5xl max-h-[90vh] overflow-y-auto rounded-2xl bg-[#0d1117] border border-white/[0.12] shadow-2xl p-6 space-y-5"
            >
              <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
                <div>
                  <span className="text-[11px] font-mono text-cyan-300">
                    {language === 'bn' ? 'পার্ট ১৪ • উইন্ডো ফাংশন' : 'Part 14 • Window Functions'}
                  </span>
                  <h3 className="text-base font-semibold text-zinc-100 mt-0.5">
                    <DualText
                      as="span"
                      en="Window Functions: OVER, PARTITION BY, RANK & DENSE_RANK"
                      bn="Window Functions: OVER, PARTITION BY, RANK ও DENSE_RANK"
                    />
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setIsWindowPopupOpen(false)}
                  aria-label="Close popup"
                  className="p-1.5 rounded-lg bg-[#131824] hover:bg-[#1a2130] border border-white/[0.08] text-zinc-300 hover:text-white transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4 stroke-[1.5]" />
                </button>
              </div>

              <div className="space-y-2">
                <span className="text-xs font-mono font-medium text-cyan-300">1. OVER (PARTITION BY) vs GROUP BY</span>
                <pre className="p-3.5 rounded-xl bg-[#0a0d14] border border-white/[0.08] text-sm font-mono text-emerald-400 overflow-x-auto">
                  {overVsGroupSql}
                </pre>
              </div>

              <div className="space-y-2">
                <span className="text-xs font-mono font-medium text-amber-300">2. ROW_NUMBER() vs RANK() vs DENSE_RANK()</span>
                <pre className="p-3.5 rounded-xl bg-[#0a0d14] border border-white/[0.08] text-sm font-mono text-emerald-400 overflow-x-auto">
                  {rankingSql}
                </pre>
              </div>

              <div className="space-y-2">
                <span className="text-xs font-mono font-medium text-purple-300">3. Advanced Window Lab ({advWindowTab})</span>
                <pre className="p-3.5 rounded-xl bg-[#0a0d14] border border-white/[0.08] text-sm font-mono text-emerald-400 overflow-x-auto">
                  {advWindowSql}
                </pre>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* PART 15: SQL QUERY PERFORMANCE & OPTIMIZATION */}
      <section className="bg-[#0d1117] border border-white/[0.08] rounded-2xl p-6 space-y-5">
        <div className="flex items-center gap-3 border-b border-white/[0.08] pb-4">
          <div className="p-2 rounded-lg bg-white/[0.04] text-zinc-300 border border-white/[0.08]">
            <ShieldCheck className="w-4 h-4 stroke-[1.5]" />
          </div>
          <div>
            <span className="text-[11px] font-mono text-zinc-400">
              {language === 'bn' ? 'পার্ট ১৫ • কুয়েরি পারফরম্যান্স ও অপটিমাইজেশন' : 'Part 15 • Query Performance & Optimization'}
            </span>
            <h2 className="text-lg font-semibold text-zinc-100 mt-0.5">
              <DualText as="span" en="SQL Query Performance & Optimization" bn="SQL কুয়েরি পারফরম্যান্স ও অপটিমাইজেশন" />
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl bg-[#131824] border border-white/[0.08] space-y-2">
            <span className="text-xs font-mono font-medium text-cyan-300">
              <DualText as="span" en="1. Avoid SELECT * in Production Queries" bn="১. প্রোডাকশন কুয়েরিতে SELECT * এড়িয়ে চলুন" />
            </span>
            <DualText
              as="p"
              className="text-xs text-zinc-400 font-sans leading-relaxed"
              en="Fetching unnecessary columns wastes network bandwidth, blocks covering indexes, and slows down sorting."
              bn="অপ্রয়োজনীয় কলাম আনলে নেটওয়ার্ক ব্যান্ডউইথ নষ্ট হয় এবং সর্টিং ধীর হয়ে যায়।"
            />
          </div>
          <div className="p-4 rounded-xl bg-[#131824] border border-white/[0.08] space-y-2">
            <span className="text-xs font-mono font-medium text-cyan-300">
              <DualText as="span" en="2. Keep WHERE Predicates Sargable" bn="২. WHERE শর্ত Sargable রাখুন" />
            </span>
            <DualText
              as="p"
              className="text-xs text-zinc-400 font-sans leading-relaxed"
              en="Avoid wrapping indexed columns in functions like YEAR(Admission_Date) = 2024; use range checks (>= '2024-01-01') instead."
              bn="WHERE-এ কলামের ওপর ফাংশন (যেমন YEAR(col) = 2024) না বসিয়ে রেঞ্জ তুলনা (>= '2024-01-01') ব্যবহার করুন।"
            />
          </div>
          <div className="p-4 rounded-xl bg-[#131824] border border-white/[0.08] space-y-2">
            <span className="text-xs font-mono font-medium text-cyan-300">
              <DualText as="span" en="3. Prefer EXISTS & UNION ALL" bn="৩. EXISTS ও UNION ALL অগ্রাধিকার দিন" />
            </span>
            <DualText
              as="p"
              className="text-xs text-zinc-400 font-sans leading-relaxed"
              en="EXISTS short-circuits on the first match and is NULL-safe; UNION ALL skips expensive duplicate sorting when rows are already distinct."
              bn="EXISTS প্রথম মিল পেলেই থামে এবং NULL-নিরাপদ; ডুপ্লিকেট না থাকলে UNION ALL অযথা সর্টিং এড়ায়।"
            />
          </div>
          <div className="p-4 rounded-xl bg-[#131824] border border-white/[0.08] space-y-2">
            <span className="text-xs font-mono font-medium text-cyan-300">
              <DualText as="span" en="4. Replace Deep Subqueries with CTEs" bn="৪. জটিল Subquery-র বদলে CTE ব্যবহার" />
            </span>
            <DualText
              as="p"
              className="text-xs text-zinc-400 font-sans leading-relaxed"
              en="Break multi-step analytics into named WITH blocks and clear table aliases (S, C, E) so queries stay readable and debuggable."
              bn="একাধিক ধাপের কুয়েরিকে WITH ব্লক ও পরিষ্কার Alias (S, C, E) দিয়ে ভাগ করলে ডিবাগ করা সহজ হয়।"
            />
          </div>
        </div>
      </section>
    </>
  );
}
