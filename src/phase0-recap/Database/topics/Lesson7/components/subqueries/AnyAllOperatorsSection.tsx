'use client';

import React, { useState, useEffect } from 'react';
import { Sliders, Maximize2, X, ArrowRight } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import DualText from '@/components/DualText';

type AnyAllMode = 'ANY' | 'ALL';

interface ModeConfig {
  id: AnyAllMode;
  problemEn: string;
  problemBn: string;
  sql: string;
  equivalentEn: string;
  equivalentBn: string;
  ruleSummary: string;
  descEn: string;
  descBn: string;
  noteEn?: string;
  noteBn?: string;
  rows: { name: string; dept: string; gpa: string; check: string }[];
}

const MODE_DATA: Record<AnyAllMode, ModeConfig> = {
  ANY: {
    id: 'ANY',
    problemEn: 'Problem: Find students whose GPA is higher than at least ONE BBA student.',
    problemBn: 'সমস্যা: এমন শিক্ষার্থীদের খুঁজুন যাদের GPA অন্তত একজন BBA শিক্ষার্থীর চেয়ে বেশি।',
    sql: `SELECT Name, Department, GPA\nFROM Students\nWHERE GPA > ANY (\n    SELECT GPA FROM Students\n    WHERE Department = 'BBA'\n);`,
    equivalentEn: 'GPA > 3.40 OR GPA > 3.70  (i.e. GPA > MIN = 3.40)',
    equivalentBn: 'GPA > 3.40 অথবা GPA > 3.70  (অর্থাৎ GPA > সর্বনিম্ন 3.40)',
    ruleSummary: 'GPA > 3.40 (MIN)',
    descEn: 'Any student whose GPA is higher than at least one BBA student qualifies.',
    descBn: 'যেকোনো শিক্ষার্থীর GPA যদি BBA-এর অন্তত একজনের চেয়ে বেশি হয়, তবেই সে নির্বাচিত হবে।',
    noteEn: "Note: Ayesha (BBA, 3.70) also qualifies because 3.70 > 3.40. Add AND Department <> 'BBA' to exclude BBA students.",
    noteBn: "নোট: Ayesha (BBA, 3.70)-ও নির্বাচিত হয়েছে কারণ 3.70 > 3.40। শুধু BBA-র বাইরের স্টুডেন্ট চাইলে AND Department <> 'BBA' যোগ করুন।",
    rows: [
      { name: 'Sumaiya', dept: 'CSE', gpa: '3.90', check: '3.90 > 3.40 ✓' },
      { name: 'Rahim', dept: 'CSE', gpa: '3.80', check: '3.80 > 3.40 ✓' },
      { name: 'Ayesha', dept: 'BBA', gpa: '3.70', check: '3.70 > 3.40 ✓' },
      { name: 'Tanvir', dept: 'CSE', gpa: '3.50', check: '3.50 > 3.40 ✓' },
    ],
  },
  ALL: {
    id: 'ALL',
    problemEn: 'Problem: Find students whose GPA is higher than EVERY BBA student.',
    problemBn: 'সমস্যা: এমন শিক্ষার্থীদের খুঁজুন যাদের GPA প্রতিটি BBA শিক্ষার্থীর চেয়ে বেশি।',
    sql: `SELECT Name, Department, GPA\nFROM Students\nWHERE GPA > ALL (\n    SELECT GPA FROM Students\n    WHERE Department = 'BBA'\n);`,
    equivalentEn: 'GPA > 3.40 AND GPA > 3.70  (i.e. GPA > MAX = 3.70)',
    equivalentBn: 'GPA > 3.40 এবং GPA > 3.70  (অর্থাৎ GPA > সর্বোচ্চ 3.70)',
    ruleSummary: 'GPA > 3.70 (MAX)',
    descEn: "A student's GPA must exceed every single BBA student (strictly > 3.70).",
    descBn: 'শিক্ষার্থীর GPA অবশ্যই BBA-এর প্রতিটি শিক্ষার্থীর চেয়ে (অর্থাৎ 3.70-এর চেয়ে) বেশি হতে হবে।',
    rows: [
      { name: 'Sumaiya', dept: 'CSE', gpa: '3.90', check: '3.90 > 3.70 ✓' },
      { name: 'Rahim', dept: 'CSE', gpa: '3.80', check: '3.80 > 3.70 ✓' },
    ],
  },
};

function AnyAllContent({
  anyAllOperator,
  setAnyAllOperator,
  language,
  isModal = false,
}: {
  anyAllOperator: AnyAllMode;
  setAnyAllOperator: (op: AnyAllMode) => void;
  language: string;
  isModal?: boolean;
}) {
  const cfg = MODE_DATA[anyAllOperator];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {(['ANY', 'ALL'] as const).map((op) => (
          <button
            key={op}
            type="button"
            onClick={() => setAnyAllOperator(op)}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-mono font-medium cursor-pointer transition-colors ${
              anyAllOperator === op
                ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/40'
                : 'bg-[#131824] text-zinc-400 hover:text-zinc-100 border border-white/[0.08]'
            }`}
          >
            GPA &gt; {op} (BBA GPAs)
          </button>
        ))}
      </div>

      <div className="p-4 rounded-xl bg-[#131824] border border-white/[0.08] space-y-3.5">
        <DualText
          as="p"
          className="text-xs text-zinc-100 font-sans font-medium"
          en={cfg.problemEn}
          bn={cfg.problemBn}
        />

        {/* 3-Step Flow */}
        <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr_auto_auto] items-stretch gap-2">
          <div className="p-2.5 rounded-lg bg-[#0a0d14] border border-cyan-500/25 space-y-1">
            <span className="text-[10px] font-mono uppercase tracking-wider text-cyan-300 font-semibold block">
              {language === 'bn' ? '১. ইনার কুয়েরি (BBA GPAs)' : '1. Inner Query (BBA GPAs)'}
            </span>
            <code className="text-[11px] font-mono text-cyan-300 block">
              [3.40, 3.70]
            </code>
          </div>

          <div className="hidden md:flex items-center justify-center text-zinc-500">
            <ArrowRight className="w-4 h-4 stroke-[1.5]" aria-hidden="true" />
          </div>

          <div className="p-2.5 rounded-lg bg-[#0a0d14] border border-amber-500/25 space-y-1">
            <span className="text-[10px] font-mono uppercase tracking-wider text-amber-300 font-semibold block">
              {language === 'bn' ? '২. সমতুল্য শর্ত' : '2. Equivalent Filter'}
            </span>
            <code className="text-[11px] font-mono text-amber-300 block">
              {language === 'bn' ? cfg.equivalentBn : cfg.equivalentEn}
            </code>
          </div>

          <div className="hidden md:flex items-center justify-center text-zinc-500">
            <ArrowRight className="w-4 h-4 stroke-[1.5]" aria-hidden="true" />
          </div>

          <div className="p-2.5 rounded-lg bg-[#0a0d14] border border-emerald-500/25 flex flex-col justify-center min-w-[100px]">
            <span className="text-[10px] font-mono uppercase tracking-wider text-emerald-400 font-semibold">
              {language === 'bn' ? '৩. ফাইনাল' : '3. Final'}
            </span>
            <span className="text-sm font-mono font-bold text-emerald-300 mt-0.5">
              {cfg.rows.length} {language === 'bn' ? 'টি সারি' : 'rows'}
            </span>
          </div>
        </div>

        <DualText as="p" className="text-xs text-zinc-300 font-sans" en={cfg.descEn} bn={cfg.descBn} />

        {/* Full SQL + Output Table */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 items-stretch">
          <pre
            className={`p-3 bg-[#0a0d14] rounded-lg font-mono text-emerald-400 overflow-x-auto border border-white/[0.06] flex items-center ${
              isModal ? 'text-sm leading-relaxed' : 'text-xs'
            }`}
          >
            {cfg.sql}
          </pre>

          <div className="overflow-x-auto rounded-lg border border-white/[0.08] bg-[#0a0d14]">
            <div className="px-3 py-1.5 bg-[#0d1117] border-b border-white/[0.08] text-[11px] font-mono text-zinc-400 flex items-center justify-between">
              <span>Output ({cfg.ruleSummary})</span>
              <span className="text-emerald-400">{cfg.rows.length} rows</span>
            </div>
            <table className={`w-full text-left font-mono ${isModal ? 'text-sm' : 'text-xs'}`}>
              <thead className="text-zinc-400 border-b border-white/[0.06]">
                <tr>
                  <th className="py-1.5 px-3">Name</th>
                  <th className="py-1.5 px-3">Department</th>
                  <th className="py-1.5 px-3">GPA</th>
                  <th className="py-1.5 px-3">Check</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.05] text-zinc-200 tabular-nums">
                {cfg.rows.map((r) => (
                  <tr key={r.name}>
                    <td className="py-1.5 px-3 font-sans text-zinc-100">{r.name}</td>
                    <td className="py-1.5 px-3 text-cyan-300">{r.dept}</td>
                    <td className="py-1.5 px-3 text-emerald-400">{r.gpa}</td>
                    <td className="py-1.5 px-3 text-[11px] text-zinc-400">{r.check}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {cfg.noteEn && cfg.noteBn && (
          <div className="text-[11px] text-zinc-400 font-sans pt-1 border-t border-white/[0.06]">
            <DualText as="span" en={cfg.noteEn} bn={cfg.noteBn} />
          </div>
        )}
      </div>
    </div>
  );
}

export default function AnyAllOperatorsSection() {
  const { language } = useLanguage();
  const [anyAllOperator, setAnyAllOperator] = useState<AnyAllMode>('ANY');
  const [isPopupOpen, setIsPopupOpen] = useState(false);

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
            <Sliders className="w-4 h-4 stroke-[1.5]" />
          </div>
          <div>
            <span className="text-[11px] font-mono text-zinc-400">
              {language === 'bn' ? 'পার্ট ৬ • ANY এবং ALL' : 'Part 6 • ANY & ALL'}
            </span>
            <h2 className="text-lg font-semibold text-zinc-100 mt-0.5">
              <DualText as="span" en="ANY and ALL Comparison Operators" bn="ANY এবং ALL তুলনামূলক অপারেটর" />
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
        className="text-xs text-zinc-400 leading-relaxed font-sans"
        en="ANY (equivalent to SOME) and ALL modify relational comparison operators (>, <, >=, <=, =) when comparing against a subquery result list."
        bn="Subquery থেকে আসা একাধিক মানের তালিকার সাথে তুলনা করতে >, <, >=, <=, = অপারেটরের সাথে ANY বা ALL ব্যবহৃত হয়।"
      />

      <AnyAllContent
        anyAllOperator={anyAllOperator}
        setAnyAllOperator={setAnyAllOperator}
        language={language}
      />

      {isPopupOpen && (
        <div
          onClick={() => setIsPopupOpen(false)}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-2xl bg-[#0d1117] border border-white/[0.12] shadow-2xl p-6 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
              <div>
                <span className="text-[11px] font-mono text-cyan-300">
                  {language === 'bn' ? 'পার্ট ৬ • ANY এবং ALL' : 'Part 6 • ANY & ALL'}
                </span>
                <h3 className="text-base font-semibold text-zinc-100 mt-0.5">
                  <DualText as="span" en="ANY and ALL Comparison Operators" bn="ANY এবং ALL তুলনামূলক অপারেটর" />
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

            <AnyAllContent
              anyAllOperator={anyAllOperator}
              setAnyAllOperator={setAnyAllOperator}
              language={language}
              isModal
            />
          </div>
        </div>
      )}
    </section>
  );
}
