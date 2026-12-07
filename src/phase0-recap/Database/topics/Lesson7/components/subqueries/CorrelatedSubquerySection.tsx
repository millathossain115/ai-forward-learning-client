'use client';

import React, { useState, useEffect } from 'react';
import { Zap, Maximize2, X, ArrowRight } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import DualText from '@/components/DualText';
import { STUDENTS_DATA, DEPT_AVERAGES } from '../../types';

const QUALIFIED_STUDENTS = STUDENTS_DATA.filter((s) => s.gpa > DEPT_AVERAGES[s.dept]);

function CorrelatedContent({
  activeIdx,
  setActiveIdx,
  language,
  isModal = false,
}: {
  activeIdx: number;
  setActiveIdx: (idx: number) => void;
  language: string;
  isModal?: boolean;
}) {
  const current = STUDENTS_DATA[activeIdx];
  const deptAvg = DEPT_AVERAGES[current.dept];
  const isQualified = current.gpa > deptAvg;

  return (
    <div className="space-y-4">
      <DualText
        as="p"
        className="text-xs text-zinc-100 font-sans font-medium"
        en="Problem: Find students whose GPA is higher than their own department's average GPA."
        bn="সমস্যা: এমন শিক্ষার্থীদের খুঁজুন যাদের GPA তাদের নিজস্ব ডিপার্টমেন্টের গড় GPA-এর চেয়ে বেশি।"
      />

      {/* SQL + Final Output Table */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 items-stretch">
        <pre
          className={`p-3 rounded-lg bg-[#0a0d14] border border-white/[0.06] font-mono text-emerald-400 overflow-x-auto flex items-center ${
            isModal ? 'text-sm leading-relaxed' : 'text-xs'
          }`}
        >
{`SELECT S.Name, S.Department, S.GPA 
FROM Students S
WHERE S.GPA > (
    SELECT AVG(S2.GPA) 
    FROM Students S2 
    WHERE S2.Department = S.Department
);`}
        </pre>

        <div className="overflow-x-auto rounded-lg border border-white/[0.08] bg-[#0a0d14]">
          <div className="px-3 py-1.5 bg-[#131824] border-b border-white/[0.08] text-[11px] font-mono text-zinc-400 flex items-center justify-between">
            <span>Final Output</span>
            <span className="text-emerald-400">{QUALIFIED_STUDENTS.length} rows</span>
          </div>
          <table className={`w-full text-left font-mono ${isModal ? 'text-sm' : 'text-xs'}`}>
            <thead className="text-zinc-400 border-b border-white/[0.06]">
              <tr>
                <th className="py-1.5 px-3">Name</th>
                <th className="py-1.5 px-3">Department</th>
                <th className="py-1.5 px-3">GPA</th>
                <th className="py-1.5 px-3">Dept Avg</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.05] text-zinc-200 tabular-nums">
              {QUALIFIED_STUDENTS.map((s) => {
                const isSelected = s.id === current.id;
                return (
                  <tr key={s.id} className={isSelected ? 'bg-cyan-500/10' : ''}>
                    <td className="py-1.5 px-3 font-sans text-zinc-100">{s.name}</td>
                    <td className="py-1.5 px-3 text-cyan-300">{s.dept}</td>
                    <td className="py-1.5 px-3 text-emerald-400">{s.gpa.toFixed(2)}</td>
                    <td className="py-1.5 px-3 text-zinc-400">{DEPT_AVERAGES[s.dept].toFixed(2)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Interactive Row-by-Row Tracer */}
      <div className="space-y-3 pt-1">
        <span className="text-xs font-mono font-medium text-zinc-400 block">
          <DualText
            as="span"
            en="Click a student to trace row-by-row execution:"
            bn="সারি ধরে ধরে এক্সিকিউশন দেখতে একজন শিক্ষার্থী বেছে নিন:"
          />
        </span>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
          {STUDENTS_DATA.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setActiveIdx(idx)}
              className={`p-2.5 rounded-lg text-left border transition-colors cursor-pointer ${
                activeIdx === idx
                  ? 'bg-cyan-500/15 border-cyan-500/40 text-zinc-100'
                  : 'bg-[#131824] border-white/[0.08] text-zinc-400 hover:text-zinc-100'
              }`}
            >
              <div className="text-xs font-medium font-mono">{s.name}</div>
              <div className="text-[11px] text-zinc-400 tabular-nums">
                {s.dept} • GPA {s.gpa.toFixed(2)}
              </div>
            </button>
          ))}
        </div>

        <div className="p-4 rounded-xl bg-[#131824] border border-white/[0.08] space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr_auto_auto] items-stretch gap-2">
            <div className="p-2.5 rounded-lg bg-[#0a0d14] border border-purple-500/25 space-y-1">
              <span className="text-[10px] font-mono uppercase tracking-wider text-purple-300 font-semibold block">
                {language === 'bn' ? '১. আউটার সারি (S)' : '1. Outer Row (S)'}
              </span>
              <div className="text-xs font-mono font-medium text-zinc-100">
                {current.name} • {current.dept} • GPA {current.gpa.toFixed(2)}
              </div>
            </div>

            <div className="hidden md:flex items-center justify-center text-zinc-500">
              <ArrowRight className="w-4 h-4 stroke-[1.5]" aria-hidden="true" />
            </div>

            <div className="p-2.5 rounded-lg bg-[#0a0d14] border border-cyan-500/25 space-y-1">
              <span className="text-[10px] font-mono uppercase tracking-wider text-cyan-300 font-semibold block">
                {language === 'bn'
                  ? `২. ইনার (S2.Department = '${current.dept}')`
                  : `2. Inner (S2.Department = '${current.dept}')`}
              </span>
              <div className="text-xs font-mono font-medium text-cyan-300">
                AVG(GPA) = {deptAvg.toFixed(4)}
              </div>
            </div>

            <div className="hidden md:flex items-center justify-center text-zinc-500">
              <ArrowRight className="w-4 h-4 stroke-[1.5]" aria-hidden="true" />
            </div>

            <div
              className={`p-2.5 rounded-lg border flex flex-col justify-center min-w-[165px] ${
                isQualified
                  ? 'bg-emerald-500/10 border-emerald-500/30'
                  : 'bg-rose-500/10 border-rose-500/30'
              }`}
            >
              <span className="text-[11px] font-mono text-zinc-200">
                {current.gpa.toFixed(2)} &gt; {deptAvg.toFixed(4)}
              </span>
              <span
                className={`text-xs font-mono font-bold mt-0.5 ${
                  isQualified ? 'text-emerald-300' : 'text-rose-300'
                }`}
              >
                {isQualified
                  ? language === 'bn'
                    ? 'নির্বাচিত (Included)'
                    : 'Qualified (Included)'
                  : language === 'bn'
                    ? 'বাদ পড়েছে (Filtered Out)'
                    : 'Disqualified (Filtered)'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function CorrelatedSubquerySection() {
  const { language } = useLanguage();
  const [correlatedActiveStudentIdx, setCorrelatedActiveStudentIdx] = useState<number>(0);
  const [isPopupOpen, setIsPopupOpen] = useState<boolean>(false);

  useEffect(() => {
    if (!isPopupOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsPopupOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isPopupOpen]);

  return (
    <section className="bg-[#0d1117] border border-white/[0.08] rounded-2xl p-6 space-y-5">
      <div className="flex items-center justify-between gap-3 border-b border-white/[0.08] pb-4">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-white/[0.04] text-zinc-300 border border-white/[0.08]">
            <Zap className="w-4 h-4 stroke-[1.5]" />
          </div>
          <div>
            <span className="text-[11px] font-mono text-zinc-400">
              {language === 'bn' ? 'পার্ট ৭ • কোরিলেটেড সাবকুয়েরি' : 'Part 7 • Correlated Subqueries'}
            </span>
            <h2 className="text-lg font-semibold text-zinc-100 mt-0.5">
              <DualText
                as="span"
                en="Correlated Subqueries: Row-by-Row Execution Tracer"
                bn="Correlated Subqueries: সারি ধরে ধরে এক্সিকিউশন ট্রেসার"
              />
            </h2>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsPopupOpen(true)}
          title={language === 'bn' ? 'পপ-আপ ভিউ' : 'Open Popup View'}
          className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#131824] hover:bg-[#1a2130] border border-white/[0.08] text-[11px] font-mono text-zinc-300 hover:text-cyan-300 transition-colors cursor-pointer shrink-0"
        >
          <Maximize2 className="w-3 h-3 stroke-[1.5]" />
          <span>{language === 'bn' ? 'পপ-আপ' : 'Pop-up'}</span>
        </button>
      </div>

      <DualText
        as="p"
        className="text-xs text-zinc-300 leading-relaxed font-sans"
        en="A correlated subquery cannot run alone. It takes the current outer row value as input, computes the matching department average, and compares them:"
        bn="Correlated subquery একা চলতে পারে না। এটি বাইরের বর্তমান সারির মান ইনপুট নিয়ে সংশ্লিষ্ট ডিপার্টমেন্টের গড় হিসাব করে এবং তুলনা করে:"
      />

      <CorrelatedContent
        activeIdx={correlatedActiveStudentIdx}
        setActiveIdx={setCorrelatedActiveStudentIdx}
        language={language}
      />

      {isPopupOpen && (
        <div
          onClick={() => setIsPopupOpen(false)}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-5xl max-h-[90vh] overflow-y-auto rounded-2xl bg-[#0d1117] border border-white/[0.12] shadow-2xl p-6 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
              <div>
                <span className="text-[11px] font-mono text-cyan-300">
                  {language === 'bn' ? 'পার্ট ৭ • কোরিলেটেড সাবকুয়েরি' : 'Part 7 • Correlated Subqueries'}
                </span>
                <h3 className="text-base font-semibold text-zinc-100 mt-0.5">
                  <DualText
                    as="span"
                    en="Correlated Subqueries: Row-by-Row Execution Tracer"
                    bn="Correlated Subqueries: সারি ধরে ধরে এক্সিকিউশন ট্রেসার"
                  />
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsPopupOpen(false)}
                aria-label="Close popup"
                className="p-1.5 rounded-lg bg-[#131824] hover:bg-[#1a2130] border border-white/[0.08] text-zinc-300 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-4 h-4 stroke-[1.5]" />
              </button>
            </div>

            <CorrelatedContent
              activeIdx={correlatedActiveStudentIdx}
              setActiveIdx={setCorrelatedActiveStudentIdx}
              language={language}
              isModal
            />
          </div>
        </div>
      )}
    </section>
  );
}
