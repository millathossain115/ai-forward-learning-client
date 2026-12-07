'use client';

import React, { useState, useEffect } from 'react';
import { Check, Code2, Copy, GitBranch, Layers, Maximize2, Split, Sparkles, Table2, X } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import DualText from '@/components/DualText';

const RECURSIVE_TRACE = [
  {
    depth: 0,
    phaseEn: 'Anchor Member (Base Case)',
    phaseBn: 'অ্যাঙ্কর মেম্বার (বেস কেস)',
    course: 'CSE-101 • Programming',
    prereq: 'NULL (Root)',
    path: 'CSE-101',
  },
  {
    depth: 1,
    phaseEn: 'Recursive Iteration 1',
    phaseBn: 'রিকার্সিভ ধাপ ১',
    course: 'CSE-301 • DBMS',
    prereq: 'CSE-101',
    path: 'CSE-101 → CSE-301',
  },
  {
    depth: 2,
    phaseEn: 'Recursive Iteration 2',
    phaseBn: 'রিকার্সিভ ধাপ ২',
    course: 'CSE-305 • Networking',
    prereq: 'CSE-301',
    path: 'CSE-101 → CSE-301 → CSE-305',
  },
];

export default function Lesson7CtesAndSetOps() {
  const { language } = useLanguage();
  const [activeSetOp, setActiveSetOp] = useState<'UNION' | 'UNION_ALL' | 'INTERSECT' | 'EXCEPT'>('UNION');
  const [activeFunctionCat, setActiveFunctionCat] = useState<'case' | 'numeric' | 'date' | 'null'>('null');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [recursiveStep, setRecursiveStep] = useState<number>(2);
  const [isCtePopupOpen, setIsCtePopupOpen] = useState<boolean>(false);
  const [isSetOpPopupOpen, setIsSetOpPopupOpen] = useState<boolean>(false);
  const [isFuncPopupOpen, setIsFuncPopupOpen] = useState<boolean>(false);

  useEffect(() => {
    if (!isCtePopupOpen && !isSetOpPopupOpen && !isFuncPopupOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsCtePopupOpen(false);
        setIsSetOpPopupOpen(false);
        setIsFuncPopupOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isCtePopupOpen, isSetOpPopupOpen, isFuncPopupOpen]);

  const handleCopy = (code: string, id: string) => {
    navigator.clipboard.writeText(code);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  const cte1Sql = `WITH AverageGPA AS (
    SELECT AVG(GPA) AS Avg_GPA 
    FROM Students
)
SELECT Name, GPA 
FROM Students, AverageGPA
WHERE GPA > Avg_GPA;`;

  const cte2Sql = `WITH CSE_Students AS (
    SELECT Student_ID, Name, GPA 
    FROM Students 
    WHERE Department = 'CSE'
)
SELECT Name, GPA 
FROM CSE_Students 
WHERE GPA >= 3.80;`;

  const recursiveSql = `WITH RECURSIVE CoursePath AS (
    -- Anchor: Root course with no prerequisite
    SELECT Course_ID, Title, Prereq_ID, 0 AS Depth
    FROM Courses WHERE Prereq_ID IS NULL
    UNION ALL
    -- Recursive: Join next dependent course
    SELECT c.Course_ID, c.Title, c.Prereq_ID, cp.Depth + 1
    FROM Courses c
    INNER JOIN CoursePath cp ON c.Prereq_ID = cp.Course_ID
)
SELECT * FROM CoursePath;`;

  const viewSql = `CREATE VIEW CSE_Top_Students AS
SELECT Student_ID, Name, GPA
FROM Students
WHERE Department = 'CSE' AND GPA >= 3.80;`;

  const setOpKeyword = activeSetOp.replace('_', ' ');
  const setOpSql = `SELECT Student_ID, Name FROM Students
WHERE Department = 'CSE'
${setOpKeyword}
SELECT Student_ID, Name FROM Students
WHERE Department = 'BBA' OR Student_ID = 101;`;

  const setOpRows: { id: number; name: string; tag?: string; isDup?: boolean }[] =
    activeSetOp === 'UNION'
      ? [
          { id: 101, name: 'Rahim', tag: 'Unique (deduplicated)' },
          { id: 103, name: 'Sumaiya' },
          { id: 105, name: 'Tanvir' },
          { id: 102, name: 'Karim' },
          { id: 106, name: 'Ayesha' },
        ]
      : activeSetOp === 'UNION_ALL'
        ? [
            { id: 101, name: 'Rahim', tag: 'From Query 1' },
            { id: 103, name: 'Sumaiya' },
            { id: 105, name: 'Tanvir' },
            { id: 102, name: 'Karim' },
            { id: 106, name: 'Ayesha' },
            { id: 101, name: 'Rahim', tag: 'Duplicate retained!', isDup: true },
          ]
        : activeSetOp === 'INTERSECT'
          ? [{ id: 101, name: 'Rahim', tag: 'In both queries' }]
          : [
              { id: 103, name: 'Sumaiya', tag: 'Only in Query 1' },
              { id: 105, name: 'Tanvir', tag: 'Only in Query 1' },
            ];

  return (
    <>
      {/* PART 8: COMMON TABLE EXPRESSIONS (CTEs) */}
      <section className="bg-[#0d1117] border border-white/[0.08] rounded-2xl p-6 space-y-5">
        <div className="flex items-center justify-between gap-3 border-b border-white/[0.08] pb-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-white/[0.04] text-zinc-300 border border-white/[0.08]">
              <Code2 className="w-4 h-4 stroke-[1.5]" />
            </div>
            <div>
              <span className="text-[11px] font-mono text-zinc-400">
                {language === 'bn' ? 'পার্ট ৮ • CTE (WITH ক্লজ)' : 'Part 8 • CTEs (WITH Clause)'}
              </span>
              <h2 className="text-lg font-semibold text-zinc-100 mt-0.5">
                <DualText
                  as="span"
                  en="Common Table Expressions (CTEs), Recursive CTEs & Views"
                  bn="Common Table Expressions (CTEs), Recursive CTE ও Views"
                />
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsCtePopupOpen(true)}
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
          en="A CTE creates a temporary, named result set defined before the main query using the WITH keyword. It makes complex nested queries far easier to read, debug, and maintain."
          bn="CTE মূল কুয়েরির আগে WITH কিওয়ার্ড ব্যবহার করে একটি অস্থায়ী নামযুক্ত রেজাল্ট সেট তৈরি করে। এটি জটিল নেস্টেড কুয়েরিকে পড়া, ডিবাগ ও মেইনটেইন করা অনেক সহজ করে।"
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl bg-[#131824] border border-white/[0.08] space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-mono font-medium text-cyan-300">
                <DualText as="span" en="Example 1: Average GPA CTE" bn="উদাহরণ ১: গড় GPA CTE" />
              </span>
              <button
                type="button"
                onClick={() => handleCopy(cte1Sql, 'cte1')}
                className="px-2 py-1 rounded bg-[#0a0d14] hover:bg-white/[0.06] border border-white/[0.08] text-zinc-300 text-[10px] font-mono flex items-center gap-1 cursor-pointer"
              >
                {copiedId === 'cte1' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                <span>{copiedId === 'cte1' ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
            <DualText
              as="p"
              className="text-xs text-zinc-300 font-sans"
              en="Problem: Find students scoring above the overall class average GPA."
              bn="সমস্যা: ক্লাসের গড় GPA-এর চেয়ে বেশি পাওয়া শিক্ষার্থীদের খুঁজুন।"
            />
            <pre className="p-3 bg-[#0a0d14] border border-white/[0.06] rounded-lg text-xs font-mono text-emerald-400 overflow-x-auto">
              {cte1Sql}
            </pre>
            <div className="rounded-lg bg-[#0a0d14] border border-white/[0.08] overflow-hidden">
              <div className="px-3 py-1.5 bg-[#0d1117] border-b border-white/[0.08] text-[10px] font-mono text-emerald-300 flex items-center gap-1.5">
                <Table2 className="w-3 h-3" />
                <span>Output (Avg_GPA = 3.5833 • 3 rows)</span>
              </div>
              <table className="w-full text-[11px] font-mono text-left">
                <thead className="text-zinc-400 border-b border-white/[0.06]">
                  <tr><th className="px-3 py-1">Name</th><th className="px-3 py-1">GPA</th></tr>
                </thead>
                <tbody className="divide-y divide-white/[0.05] text-zinc-200 tabular-nums">
                  <tr><td className="px-3 py-1 font-sans">Rahim</td><td className="px-3 py-1 text-emerald-400">3.80</td></tr>
                  <tr><td className="px-3 py-1 font-sans">Sumaiya</td><td className="px-3 py-1 text-emerald-400">3.90</td></tr>
                  <tr><td className="px-3 py-1 font-sans">Ayesha</td><td className="px-3 py-1 text-emerald-400">3.70</td></tr>
                </tbody>
              </table>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[#131824] border border-white/[0.08] space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-mono font-medium text-purple-300">
                <DualText as="span" en="Example 2: Filtered Subset CTE" bn="উদাহরণ ২: ফিল্টারিং CTE" />
              </span>
              <button
                type="button"
                onClick={() => handleCopy(cte2Sql, 'cte2')}
                className="px-2 py-1 rounded bg-[#0a0d14] hover:bg-white/[0.06] border border-white/[0.08] text-zinc-300 text-[10px] font-mono flex items-center gap-1 cursor-pointer"
              >
                {copiedId === 'cte2' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                <span>{copiedId === 'cte2' ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
            <DualText
              as="p"
              className="text-xs text-zinc-300 font-sans"
              en="Problem: Isolate CSE students first, then filter those with GPA >= 3.80."
              bn="সমস্যা: প্রথমে CSE শিক্ষার্থীদের আলাদা করে তাদের মধ্য থেকে GPA >= 3.80 খুঁজুন।"
            />
            <pre className="p-3 bg-[#0a0d14] border border-white/[0.06] rounded-lg text-xs font-mono text-emerald-400 overflow-x-auto">
              {cte2Sql}
            </pre>
            <div className="rounded-lg bg-[#0a0d14] border border-white/[0.08] overflow-hidden">
              <div className="px-3 py-1.5 bg-[#0d1117] border-b border-white/[0.08] text-[10px] font-mono text-purple-300 flex items-center gap-1.5">
                <Table2 className="w-3 h-3" />
                <span>Output (CSE &amp; GPA &gt;= 3.80 • 2 rows)</span>
              </div>
              <table className="w-full text-[11px] font-mono text-left">
                <thead className="text-zinc-400 border-b border-white/[0.06]">
                  <tr><th className="px-3 py-1">Name</th><th className="px-3 py-1">GPA</th></tr>
                </thead>
                <tbody className="divide-y divide-white/[0.05] text-zinc-200 tabular-nums">
                  <tr><td className="px-3 py-1 font-sans">Rahim</td><td className="px-3 py-1 text-emerald-400">3.80</td></tr>
                  <tr><td className="px-3 py-1 font-sans">Sumaiya</td><td className="px-3 py-1 text-emerald-400">3.90</td></tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Recursive CTE Interactive Tracer */}
        <div className="p-4 rounded-xl bg-[#131824] border border-cyan-500/25 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-mono font-medium text-cyan-300">
              <GitBranch className="w-4 h-4 stroke-[1.5]" />
              <DualText
                as="span"
                en="WITH RECURSIVE CTE — Course Prerequisite Chain (Illustrative)"
                bn="WITH RECURSIVE CTE — কোর্স প্রিরিকুইজিট চেইন (উদাহরণ)"
              />
            </div>
            <div className="flex items-center gap-1.5">
              {[0, 1, 2].map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setRecursiveStep(d)}
                  className={`px-2.5 py-1 rounded text-[11px] font-mono font-medium cursor-pointer transition-colors ${
                    recursiveStep === d
                      ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/40'
                      : 'bg-[#0a0d14] text-zinc-400 hover:text-zinc-100 border border-white/[0.08]'
                  }`}
                >
                  {d === 0 ? 'Depth 0 (Anchor)' : `Depth ${d}`}
                </button>
              ))}
              <button
                type="button"
                onClick={() => handleCopy(recursiveSql, 'rec')}
                className="px-2 py-1 rounded bg-[#0a0d14] hover:bg-white/[0.06] border border-white/[0.08] text-zinc-300 text-[10px] font-mono flex items-center gap-1 cursor-pointer ml-1"
              >
                {copiedId === 'rec' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                <span>{copiedId === 'rec' ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
            <pre className="p-3 bg-[#0a0d14] border border-white/[0.06] rounded-lg text-[11px] font-mono text-emerald-400 overflow-x-auto">
              {recursiveSql}
            </pre>
            <div className="rounded-lg bg-[#0a0d14] border border-white/[0.08] overflow-hidden">
              <div className="px-3 py-1.5 bg-[#0d1117] border-b border-white/[0.08] text-[10px] font-mono text-cyan-300">
                Accumulated Rows up to Depth {recursiveStep}
              </div>
              <table className="w-full text-[11px] font-mono text-left">
                <thead className="text-zinc-400 border-b border-white/[0.06]">
                  <tr>
                    <th className="px-3 py-1.5">Depth</th>
                    <th className="px-3 py-1.5">Course</th>
                    <th className="px-3 py-1.5">Prereq_ID</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.05]">
                  {RECURSIVE_TRACE.filter((r) => r.depth <= recursiveStep).map((r) => (
                    <tr key={r.depth} className={r.depth === recursiveStep ? 'bg-cyan-500/10' : ''}>
                      <td className="px-3 py-1.5 text-amber-300 font-bold">{r.depth}</td>
                      <td className="px-3 py-1.5 text-zinc-100">{r.course}</td>
                      <td className="px-3 py-1.5 text-emerald-400">{r.prereq}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* VIEW vs CTE vs Derived Table Comparison */}
        <div className="p-4 rounded-xl bg-[#131824] border border-white/[0.08] space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-mono font-medium text-indigo-300">
              <Layers className="w-4 h-4 stroke-[1.5]" />
              <DualText
                as="span"
                en="CREATE VIEW vs CTE (WITH) vs Derived Table"
                bn="CREATE VIEW বনাম CTE (WITH) বনাম Derived Table"
              />
            </div>
            <button
              type="button"
              onClick={() => handleCopy(viewSql, 'view')}
              className="px-2 py-1 rounded bg-[#0a0d14] hover:bg-white/[0.06] border border-white/[0.08] text-zinc-300 text-[10px] font-mono flex items-center gap-1 cursor-pointer"
            >
              {copiedId === 'view' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
              <span>{copiedId === 'view' ? 'Copied' : 'Copy View'}</span>
            </button>
          </div>

          <pre className="p-3 bg-[#0a0d14] border border-white/[0.06] rounded-lg text-xs font-mono text-emerald-400 overflow-x-auto">
            {viewSql}
          </pre>

          <div className="overflow-x-auto rounded-lg border border-white/[0.08] bg-[#0a0d14]">
            <table className="w-full text-xs text-left font-sans">
              <thead className="text-[11px] font-mono text-zinc-400 bg-[#0d1117] border-b border-white/[0.08]">
                <tr>
                  <th className="py-2 px-3"><DualText as="span" en="Feature" bn="বৈশিষ্ট্য" /></th>
                  <th className="py-2 px-3 text-cyan-300">Derived Table (FROM (...))</th>
                  <th className="py-2 px-3 text-emerald-300">CTE (WITH ...)</th>
                  <th className="py-2 px-3 text-purple-300">CREATE VIEW</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.05] text-zinc-300 text-[11px]">
                <tr>
                  <td className="py-2 px-3 font-semibold text-white"><DualText as="span" en="Lifespan" bn="স্থায়িত্ব" /></td>
                  <td className="py-2 px-3"><DualText as="span" en="Single query only" bn="শুধু একটি কুয়েরির জন্য" /></td>
                  <td className="py-2 px-3"><DualText as="span" en="Single query only" bn="শুধু একটি কুয়েরির জন্য" /></td>
                  <td className="py-2 px-3"><DualText as="span" en="Persisted in DB schema" bn="ডেটাবেস স্কিমায় স্থায়ী থাকে" /></td>
                </tr>
                <tr>
                  <td className="py-2 px-3 font-semibold text-white"><DualText as="span" en="Reusability" bn="পুনর্ব্যবহার" /></td>
                  <td className="py-2 px-3"><DualText as="span" en="Inline, cannot reference twice" bn="ইনলাইন, দুবার ব্যবহার যায় না" /></td>
                  <td className="py-2 px-3"><DualText as="span" en="Reusable in query + recursion" bn="একই কুয়েরিতে বারবার ও রিকার্সিভ" /></td>
                  <td className="py-2 px-3"><DualText as="span" en="Shared across all queries" bn="সব ইউজার ও কুয়েরিতে ব্যবহারযোগ্য" /></td>
                </tr>
                <tr>
                  <td className="py-2 px-3 font-semibold text-white"><DualText as="span" en="Best Use Case" bn="সেরা ব্যবহার" /></td>
                  <td className="py-2 px-3"><DualText as="span" en="Quick one-off sub-aggregation" bn="ছোট এককালীন সাব-অ্যাগ্রিগেশন" /></td>
                  <td className="py-2 px-3"><DualText as="span" en="Readable multi-step analytics" bn="ধাপে ধাপে জটিল অ্যানালিটিক্স" /></td>
                  <td className="py-2 px-3"><DualText as="span" en="Security abstraction & reports" bn="নিরাপত্তা ও স্ট্যান্ডার্ড রিপোর্ট" /></td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {isCtePopupOpen && (
          <div
            onClick={() => setIsCtePopupOpen(false)}
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-5xl max-h-[90vh] overflow-y-auto rounded-2xl bg-[#0d1117] border border-white/[0.12] shadow-2xl p-6 space-y-5"
            >
              <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
                <div>
                  <span className="text-[11px] font-mono text-cyan-300">
                    {language === 'bn' ? 'পার্ট ৮ • CTE (WITH ক্লজ)' : 'Part 8 • CTEs (WITH Clause)'}
                  </span>
                  <h3 className="text-base font-semibold text-zinc-100 mt-0.5">
                    <DualText
                      as="span"
                      en="Common Table Expressions (CTEs), Recursive CTEs & Views"
                      bn="Common Table Expressions (CTEs), Recursive CTE ও Views"
                    />
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setIsCtePopupOpen(false)}
                  aria-label="Close popup"
                  className="p-1.5 rounded-lg bg-[#131824] hover:bg-[#1a2130] border border-white/[0.08] text-zinc-300 hover:text-white transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4 stroke-[1.5]" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-[#131824] border border-white/[0.08] space-y-2">
                  <span className="text-xs font-mono font-medium text-cyan-300">Example 1: Average GPA CTE</span>
                  <pre className="p-3 bg-[#0a0d14] border border-white/[0.06] rounded-lg text-sm font-mono text-emerald-400 overflow-x-auto">{cte1Sql}</pre>
                </div>
                <div className="p-4 rounded-xl bg-[#131824] border border-white/[0.08] space-y-2">
                  <span className="text-xs font-mono font-medium text-purple-300">Example 2: Filtered Subset CTE</span>
                  <pre className="p-3 bg-[#0a0d14] border border-white/[0.06] rounded-lg text-sm font-mono text-emerald-400 overflow-x-auto">{cte2Sql}</pre>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-[#131824] border border-white/[0.08] space-y-2">
                <span className="text-xs font-mono font-medium text-cyan-300">WITH RECURSIVE CTE</span>
                <pre className="p-3 bg-[#0a0d14] border border-white/[0.06] rounded-lg text-sm font-mono text-emerald-400 overflow-x-auto">{recursiveSql}</pre>
              </div>

              <div className="p-4 rounded-xl bg-[#131824] border border-white/[0.08] space-y-2">
                <span className="text-xs font-mono font-medium text-indigo-300">CREATE VIEW</span>
                <pre className="p-3 bg-[#0a0d14] border border-white/[0.06] rounded-lg text-sm font-mono text-emerald-400 overflow-x-auto">{viewSql}</pre>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* PART 9: SQL SET OPERATIONS */}
      <section className="bg-[#0d1117] border border-white/[0.08] rounded-2xl p-6 space-y-5">
        <div className="flex items-center justify-between gap-3 border-b border-white/[0.08] pb-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-white/[0.04] text-zinc-300 border border-white/[0.08]">
              <Split className="w-4 h-4 stroke-[1.5]" />
            </div>
            <div>
              <span className="text-[11px] font-mono text-zinc-400">
                {language === 'bn' ? 'পার্ট ৯ • সেট অপারেশন' : 'Part 9 • Set Operations'}
              </span>
              <h2 className="text-lg font-semibold text-zinc-100 mt-0.5">
                <DualText
                  as="span"
                  en="SQL Set Operations: UNION, UNION ALL, INTERSECT & EXCEPT"
                  bn="SQL সেট অপারেশন: UNION, UNION ALL, INTERSECT ও EXCEPT"
                />
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsSetOpPopupOpen(true)}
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
          en="Set operations combine the results of two or more independent SELECT statements (with matching column count & compatible types) into one result set:"
          bn="একই কলাম সংখ্যা ও সামঞ্জস্যপূর্ণ ডেটা টাইপযুক্ত দুটি বা ততোধিক SELECT কুয়েরির ফলাফল একত্রিত করতে সেট অপারেশন ব্যবহৃত হয়:"
        />

        <div className="flex flex-wrap gap-2">
          {(['UNION', 'UNION_ALL', 'INTERSECT', 'EXCEPT'] as const).map(op => (
            <button
              key={op}
              type="button"
              onClick={() => setActiveSetOp(op)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-mono font-medium transition-colors cursor-pointer ${
                activeSetOp === op
                  ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/40'
                  : 'bg-[#131824] text-zinc-400 hover:text-zinc-100 border border-white/[0.08]'
              }`}
            >
              {op.replace('_', ' ')}
            </button>
          ))}
        </div>

        <div className="p-4 rounded-xl bg-[#131824] border border-white/[0.08] space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="p-3 bg-[#0a0d14] border border-white/[0.06] rounded-lg space-y-1">
              <span className="text-xs font-mono font-medium text-cyan-300">Query 1: CSE Students</span>
              <div className="text-xs text-zinc-300 font-mono">[101: Rahim, 103: Sumaiya, 105: Tanvir]</div>
            </div>
            <div className="p-3 bg-[#0a0d14] border border-white/[0.06] rounded-lg space-y-1">
              <span className="text-xs font-mono font-medium text-amber-300">Query 2: BBA + Rahim</span>
              <div className="text-xs text-zinc-300 font-mono">[102: Karim, 106: Ayesha, 101: Rahim]</div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 items-stretch">
            <div className="relative">
              <button
                type="button"
                onClick={() => handleCopy(setOpSql, 'setop')}
                className="absolute top-2.5 right-2.5 px-2 py-1 rounded bg-[#131824] hover:bg-white/[0.06] border border-white/[0.08] text-zinc-300 text-[10px] font-mono flex items-center gap-1 cursor-pointer"
              >
                {copiedId === 'setop' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                <span>{copiedId === 'setop' ? 'Copied' : 'Copy'}</span>
              </button>
              <pre className="p-3.5 h-full bg-[#0a0d14] border border-white/[0.06] rounded-lg text-xs font-mono text-emerald-400 overflow-x-auto flex items-center">
                {setOpSql}
              </pre>
            </div>

            <div className="rounded-lg bg-[#0a0d14] border border-white/[0.08] overflow-hidden">
              <div className="px-3 py-1.5 bg-[#0d1117] border-b border-white/[0.08] text-[11px] font-mono text-zinc-400 flex items-center justify-between gap-2">
                <span className="text-emerald-400 font-medium">
                  Output ({setOpKeyword} • {setOpRows.length} {setOpRows.length === 1 ? 'row' : 'rows'})
                </span>
                <span>
                  {activeSetOp === 'UNION' && (language === 'bn' ? 'ডুপ্লিকেট বাদ' : 'Unique rows only')}
                  {activeSetOp === 'UNION_ALL' && (language === 'bn' ? 'ডুপ্লিকেটসহ (দ্রুততম)' : 'Duplicates kept (fastest)')}
                  {activeSetOp === 'INTERSECT' && (language === 'bn' ? 'উভয় সেটে কমন' : 'Common to both')}
                  {activeSetOp === 'EXCEPT' && (language === 'bn' ? 'প্রথম সেট − দ্বিতীয় সেট' : 'Left minus right')}
                </span>
              </div>
              <table className="w-full text-xs font-mono text-left">
                <thead className="text-zinc-400 border-b border-white/[0.06]">
                  <tr>
                    <th className="py-1.5 px-3">Student_ID</th>
                    <th className="py-1.5 px-3">Name</th>
                    <th className="py-1.5 px-3">Note</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.05] text-zinc-200 tabular-nums">
                  {setOpRows.map((r, idx) => (
                    <tr key={`${r.id}-${idx}`} className={r.isDup ? 'bg-rose-500/10' : ''}>
                      <td className="py-1.5 px-3 text-cyan-300">{r.id}</td>
                      <td className="py-1.5 px-3 font-sans text-zinc-100">{r.name}</td>
                      <td className={`py-1.5 px-3 text-[11px] ${r.isDup ? 'text-rose-300 font-semibold' : 'text-zinc-400'}`}>
                        {r.tag ?? '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {activeSetOp === 'INTERSECT' && (
            <DualText
              as="p"
              className="text-[11px] text-zinc-400 font-sans"
              en="Note: INTERSECT is native in PostgreSQL/Oracle and MySQL 8.0.31+; older MySQL simulates it via INNER JOIN or EXISTS."
              bn="নোট: PostgreSQL, Oracle ও MySQL 8.0.31+-এ INTERSECT সরাসরি কাজ করে; পুরনো MySQL-এ INNER JOIN বা EXISTS দিয়ে করতে হয়।"
            />
          )}
          {activeSetOp === 'EXCEPT' && (
            <DualText
              as="p"
              className="text-[11px] text-zinc-400 font-sans"
              en="Note: EXCEPT (MINUS in Oracle) removes Rahim because he also appears in Query 2."
              bn="নোট: Query 2-তে থাকায় Rahim বাদ পড়েছে (Oracle-এ এটি MINUS নামে পরিচিত)।"
            />
          )}
        </div>

        {isSetOpPopupOpen && (
          <div
            onClick={() => setIsSetOpPopupOpen(false)}
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-2xl bg-[#0d1117] border border-white/[0.12] shadow-2xl p-6 space-y-4"
            >
              <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
                <div>
                  <span className="text-[11px] font-mono text-cyan-300">
                    {language === 'bn' ? 'পার্ট ৯ • সেট অপারেশন' : 'Part 9 • Set Operations'}
                  </span>
                  <h3 className="text-base font-semibold text-zinc-100 mt-0.5">
                    <DualText
                      as="span"
                      en="SQL Set Operations: UNION, UNION ALL, INTERSECT & EXCEPT"
                      bn="SQL সেট অপারেশন: UNION, UNION ALL, INTERSECT ও EXCEPT"
                    />
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setIsSetOpPopupOpen(false)}
                  aria-label="Close popup"
                  className="p-1.5 rounded-lg bg-[#131824] hover:bg-[#1a2130] border border-white/[0.08] text-zinc-300 hover:text-white transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4 stroke-[1.5]" />
                </button>
              </div>

              <div className="flex flex-wrap gap-2">
                {(['UNION', 'UNION_ALL', 'INTERSECT', 'EXCEPT'] as const).map(op => (
                  <button
                    key={op}
                    type="button"
                    onClick={() => setActiveSetOp(op)}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-mono font-medium transition-colors cursor-pointer ${
                      activeSetOp === op
                        ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/40'
                        : 'bg-[#131824] text-zinc-400 hover:text-zinc-100 border border-white/[0.08]'
                    }`}
                  >
                    {op.replace('_', ' ')}
                  </button>
                ))}
              </div>

              <pre className="p-4 bg-[#0a0d14] border border-white/[0.08] rounded-xl text-sm font-mono text-emerald-400 overflow-x-auto leading-relaxed">
                {setOpSql}
              </pre>

              <div className="rounded-xl bg-[#0a0d14] border border-white/[0.08] overflow-hidden">
                <div className="px-4 py-2 bg-[#131824] border-b border-white/[0.08] text-xs font-mono text-emerald-400">
                  Output ({setOpKeyword} • {setOpRows.length} {setOpRows.length === 1 ? 'row' : 'rows'})
                </div>
                <table className="w-full text-sm font-mono text-left">
                  <thead className="text-zinc-400 border-b border-white/[0.06] text-xs">
                    <tr>
                      <th className="py-2 px-4">Student_ID</th>
                      <th className="py-2 px-4">Name</th>
                      <th className="py-2 px-4">Note</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.05] text-zinc-200 tabular-nums">
                    {setOpRows.map((r, idx) => (
                      <tr key={`${r.id}-${idx}`} className={r.isDup ? 'bg-rose-500/10' : ''}>
                        <td className="py-2 px-4 text-cyan-300">{r.id}</td>
                        <td className="py-2 px-4 font-sans text-zinc-100">{r.name}</td>
                        <td className={`py-2 px-4 text-xs ${r.isDup ? 'text-rose-300 font-semibold' : 'text-zinc-400'}`}>
                          {r.tag ?? '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* PART 10: NULL-SAFE & CONDITIONAL ANALYTICS */}
      <section className="bg-[#0d1117] border border-white/[0.08] rounded-2xl p-6 space-y-5">
        <div className="flex items-center justify-between gap-3 border-b border-white/[0.08] pb-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-white/[0.04] text-zinc-300 border border-white/[0.08]">
              <Sparkles className="w-4 h-4 stroke-[1.5]" />
            </div>
            <div>
              <span className="text-[11px] font-mono text-zinc-400">
                {language === 'bn' ? 'পার্ট ১০ • NULL-নিরাপদ ও কন্ডিশনাল SQL' : 'Part 10 • NULL-Safe & Conditional SQL'}
              </span>
              <h2 className="text-lg font-semibold text-zinc-100 mt-0.5">
                <DualText
                  as="span"
                  en="COALESCE, NULLIF & Conditional Analytics"
                  bn="COALESCE, NULLIF ও কন্ডিশনাল অ্যানালিটিক্স"
                />
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsFuncPopupOpen(true)}
            title={language === 'bn' ? 'পপ-আপ ভিউ' : 'Open Popup View'}
            className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#131824] hover:bg-[#1a2130] border border-white/[0.08] text-[11px] font-mono text-zinc-300 hover:text-cyan-300 transition-colors cursor-pointer shrink-0"
          >
            <Maximize2 className="w-3 h-3 stroke-[1.5]" />
            <span>{language === 'bn' ? 'পপ-আপ' : 'Pop-up'}</span>
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          {([
            { id: 'null' as const, label: 'COALESCE & NULLIF' },
            { id: 'case' as const, label: 'CASE WHEN Bucketing' },
            { id: 'date' as const, label: 'Date & Temporal' },
            { id: 'numeric' as const, label: 'Safe Math & Rounding' },
          ]).map(cat => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setActiveFunctionCat(cat.id)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-mono font-medium cursor-pointer transition-colors ${
                activeFunctionCat === cat.id
                  ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/40'
                  : 'bg-[#131824] text-zinc-400 hover:text-zinc-100 border border-white/[0.08]'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div className="p-4 rounded-xl bg-[#131824] border border-white/[0.08] space-y-3">
          {activeFunctionCat === 'null' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div className="p-3.5 bg-[#0a0d14] rounded-xl border border-white/[0.08] space-y-2.5">
                <span className="text-cyan-300 font-mono font-medium block">COALESCE(val1, val2, ... fallback)</span>
                <DualText
                  as="p"
                  className="text-zinc-400 font-sans leading-relaxed"
                  en="Returns the first non-NULL value. Replaces missing values (like Nabila's NULL Email) with safe defaults."
                  bn="তালিকার প্রথম non-NULL মান ফেরত দেয়। অনুপস্থিত মানের (যেমন Nabila-র NULL Email) বদলে নিরাপদ ডিফল্ট বসায়।"
                />
                <pre className="p-2.5 bg-black/50 rounded font-mono text-[11px] text-emerald-400 overflow-x-auto">
{`SELECT Name, COALESCE(Email, 'No Email') AS Contact
FROM Students;`}
                </pre>
                <div className="rounded-lg border border-white/[0.06] bg-[#0d1117] overflow-hidden">
                  <div className="px-2.5 py-1 text-[10px] font-mono text-zinc-400 border-b border-white/[0.06]">
                    Sample Output (6 rows)
                  </div>
                  <table className="w-full text-[11px] font-mono text-left">
                    <tbody className="divide-y divide-white/[0.05]">
                      <tr><td className="px-2.5 py-1 text-zinc-200 font-sans">Rahim</td><td className="px-2.5 py-1 text-zinc-400">rahim@uni.edu</td></tr>
                      <tr className="bg-amber-500/10"><td className="px-2.5 py-1 text-zinc-100 font-sans">Nabila (NULL →)</td><td className="px-2.5 py-1 text-amber-300 font-semibold">No Email</td></tr>
                    </tbody>
                  </table>
                </div>
              </div>
              <div className="p-3.5 bg-[#0a0d14] rounded-xl border border-white/[0.08] space-y-2.5">
                <span className="text-cyan-300 font-mono font-medium block">NULLIF(expr1, expr2) — Safe Division</span>
                <DualText
                  as="p"
                  className="text-zinc-400 font-sans leading-relaxed"
                  en="Returns NULL if expr1 = expr2, otherwise returns expr1. Essential to prevent division-by-zero errors in analytics."
                  bn="expr1 = expr2 হলে NULL ফেরত দেয়। অ্যানালিটিক্সে শূন্য দিয়ে ভাগ করার (division-by-zero) এরর ঠেকাতে অপরিহার্য।"
                />
                <pre className="p-2.5 bg-black/50 rounded font-mono text-[11px] text-emerald-400 overflow-x-auto">
{`SELECT Total_Points / NULLIF(Credits, 0) AS GPA
FROM Courses;`}
                </pre>
                <div className="p-2 rounded-lg border border-white/[0.06] bg-[#0d1117] text-[11px] font-mono text-zinc-300">
                  <span className="text-zinc-400">If Credits = 0: </span>
                  <span className="text-cyan-300">NULLIF(0, 0) → NULL</span>
                  <span className="text-zinc-400"> → </span>
                  <span className="text-emerald-400">Safe NULL (no crash!)</span>
                </div>
              </div>
            </div>
          )}

          {activeFunctionCat === 'case' && (
            <div className="p-3.5 bg-[#0a0d14] rounded-xl border border-white/[0.08] space-y-3 text-xs">
              <span className="text-cyan-300 font-mono font-medium block">CASE WHEN — Conditional Bucketing</span>
              <DualText
                as="p"
                className="text-zinc-400 font-sans"
                en="Classify rows dynamically inside SELECT or inside SUM(...) for conditional pivot counts."
                bn="SELECT বা SUM(...)-এর ভেতরে শর্তসাপেক্ষ ক্যাটাগরি ও পিভট গণনা করতে ব্যবহৃত হয়।"
              />
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 items-stretch">
                <pre className="p-2.5 bg-black/50 rounded font-mono text-[11px] text-emerald-400 overflow-x-auto flex items-center">
{`SELECT Name, GPA,
  CASE
    WHEN GPA >= 3.80 THEN 'Dean List'
    WHEN GPA >= 3.50 THEN 'Honors'
    ELSE 'Standard'
  END AS Standing
FROM Students;`}
                </pre>
                <div className="rounded-lg border border-white/[0.06] bg-[#0d1117] overflow-hidden">
                  <div className="px-2.5 py-1 text-[10px] font-mono text-zinc-400 border-b border-white/[0.06]">
                    Output (6 rows)
                  </div>
                  <table className="w-full text-[11px] font-mono text-left">
                    <thead className="text-zinc-400 border-b border-white/[0.06]">
                      <tr><th className="px-2.5 py-1">Name</th><th className="px-2.5 py-1">GPA</th><th className="px-2.5 py-1">Standing</th></tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.05]">
                      <tr><td className="px-2.5 py-1 font-sans text-zinc-200">Sumaiya</td><td className="px-2.5 py-1 text-emerald-400">3.90</td><td className="px-2.5 py-1 text-cyan-300">Dean List</td></tr>
                      <tr><td className="px-2.5 py-1 font-sans text-zinc-200">Rahim</td><td className="px-2.5 py-1 text-emerald-400">3.80</td><td className="px-2.5 py-1 text-cyan-300">Dean List</td></tr>
                      <tr><td className="px-2.5 py-1 font-sans text-zinc-200">Ayesha</td><td className="px-2.5 py-1 text-emerald-400">3.70</td><td className="px-2.5 py-1 text-purple-300">Honors</td></tr>
                      <tr><td className="px-2.5 py-1 font-sans text-zinc-200">Tanvir</td><td className="px-2.5 py-1 text-emerald-400">3.50</td><td className="px-2.5 py-1 text-purple-300">Honors</td></tr>
                      <tr><td className="px-2.5 py-1 font-sans text-zinc-200">Karim</td><td className="px-2.5 py-1 text-zinc-300">3.40</td><td className="px-2.5 py-1 text-zinc-400">Standard</td></tr>
                      <tr><td className="px-2.5 py-1 font-sans text-zinc-200">Nabila</td><td className="px-2.5 py-1 text-zinc-300">3.20</td><td className="px-2.5 py-1 text-zinc-400">Standard</td></tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {activeFunctionCat === 'numeric' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono">
              <div className="p-3 bg-[#0a0d14] rounded-xl border border-white/[0.08]">
                <span className="text-cyan-300 font-medium">ROUND(val, decimals)</span>
                <DualText as="p" className="text-[11px] text-zinc-400 font-sans mt-1" en="Standard rounding for averages" bn="গড় মান রাউন্ড করা" />
                <code className="text-[11px] text-emerald-300 block bg-black/40 p-1.5 rounded mt-1.5">ROUND(3.5833, 2) =&gt; 3.58</code>
              </div>
              <div className="p-3 bg-[#0a0d14] rounded-xl border border-white/[0.08]">
                <span className="text-cyan-300 font-medium">COALESCE(SUM(x), 0)</span>
                <DualText as="p" className="text-[11px] text-zinc-400 font-sans mt-1" en="Turn empty aggregate NULL into 0" bn="খালি অ্যাগ্রিগেটের NULL-কে 0 করা" />
                <code className="text-[11px] text-emerald-300 block bg-black/40 p-1.5 rounded mt-1.5">COALESCE(SUM(Credits), 0)</code>
              </div>
            </div>
          )}

          {activeFunctionCat === 'date' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono">
              <div className="p-3 bg-[#0a0d14] rounded-xl border border-white/[0.08]">
                <span className="text-cyan-300 font-medium">YEAR(date) / DATE_TRUNC</span>
                <DualText as="p" className="text-[11px] text-zinc-400 font-sans mt-1" en="Group admissions by year or month" bn="বছর বা মাস অনুযায়ী গ্রুপিং" />
                <code className="text-[11px] text-emerald-300 block bg-black/40 p-1.5 rounded mt-1.5">YEAR(&apos;2024-01-15&apos;) =&gt; 2024</code>
              </div>
              <div className="p-3 bg-[#0a0d14] rounded-xl border border-white/[0.08]">
                <span className="text-cyan-300 font-medium">DATEDIFF(d1, d2)</span>
                <DualText as="p" className="text-[11px] text-zinc-400 font-sans mt-1" en="Days elapsed since admission" bn="ভর্তির পর থেকে অতিবাহিত দিন" />
                <code className="text-[11px] text-emerald-300 block bg-black/40 p-1.5 rounded mt-1.5">DATEDIFF(CURRENT_DATE(), Admission_Date)</code>
              </div>
            </div>
          )}
        </div>

        {isFuncPopupOpen && (
          <div
            onClick={() => setIsFuncPopupOpen(false)}
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-2xl bg-[#0d1117] border border-white/[0.12] shadow-2xl p-6 space-y-4"
            >
              <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
                <div>
                  <span className="text-[11px] font-mono text-cyan-300">
                    {language === 'bn' ? 'পার্ট ১০ • NULL-নিরাপদ ও কন্ডিশনাল SQL' : 'Part 10 • NULL-Safe & Conditional SQL'}
                  </span>
                  <h3 className="text-base font-semibold text-zinc-100 mt-0.5">
                    <DualText
                      as="span"
                      en="COALESCE, NULLIF & Conditional Analytics"
                      bn="COALESCE, NULLIF ও কন্ডিশনাল অ্যানালিটিক্স"
                    />
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setIsFuncPopupOpen(false)}
                  aria-label="Close popup"
                  className="p-1.5 rounded-lg bg-[#131824] hover:bg-[#1a2130] border border-white/[0.08] text-zinc-300 hover:text-white transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4 stroke-[1.5]" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                <div className="p-3.5 bg-[#131824] rounded-xl border border-white/[0.08] space-y-2">
                  <span className="text-cyan-300 font-mono font-medium block">COALESCE(Email, &apos;No Email&apos;)</span>
                  <pre className="p-2.5 bg-[#0a0d14] rounded font-mono text-xs text-emerald-400 overflow-x-auto">{`SELECT Name, COALESCE(Email, 'No Email') AS Contact\nFROM Students;`}</pre>
                </div>
                <div className="p-3.5 bg-[#131824] rounded-xl border border-white/[0.08] space-y-2">
                  <span className="text-cyan-300 font-mono font-medium block">NULLIF(Credits, 0)</span>
                  <pre className="p-2.5 bg-[#0a0d14] rounded font-mono text-xs text-emerald-400 overflow-x-auto">{`SELECT Total_Points / NULLIF(Credits, 0) AS GPA\nFROM Courses;`}</pre>
                </div>
              </div>

              <div className="p-3.5 bg-[#131824] rounded-xl border border-white/[0.08] space-y-2 text-xs">
                <span className="text-cyan-300 font-mono font-medium block">CASE WHEN — Conditional Bucketing</span>
                <pre className="p-2.5 bg-[#0a0d14] rounded font-mono text-xs text-emerald-400 overflow-x-auto">{`SELECT Name, GPA,\n  CASE\n    WHEN GPA >= 3.80 THEN 'Dean List'\n    WHEN GPA >= 3.50 THEN 'Honors'\n    ELSE 'Standard'\n  END AS Standing\nFROM Students;`}</pre>
              </div>
            </div>
          </div>
        )}
      </section>
    </>
  );
}
