'use client';

import React, { useState, useEffect } from 'react';
import { GitMerge, ListOrdered, Workflow, AlertTriangle, Check, Copy, Filter, Maximize2, X } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import DualText from '@/components/DualText';

const EXEC_STEPS = [
  {
    num: 1,
    name: 'FROM',
    descEn: 'Load base Students table (6 rows)',
    descBn: 'Students টেবিল লোড (৬টি সারি)',
    rowsNote: '6 rows loaded: Rahim (CSE, 3.8), Karim (BBA, 3.4), Sumaiya (CSE, 3.9), Nabila (EEE, 3.2), Tanvir (CSE, 3.5), Ayesha (BBA, 3.7)',
    previewHeaders: ['Name', 'Dept', 'GPA'],
    previewRows: [
      ['Rahim', 'CSE', '3.80'],
      ['Karim', 'BBA', '3.40'],
      ['Sumaiya', 'CSE', '3.90'],
      ['Nabila', 'EEE', '3.20'],
      ['Tanvir', 'CSE', '3.50'],
      ['Ayesha', 'BBA', '3.70'],
    ],
  },
  {
    num: 2,
    name: 'WHERE',
    descEn: 'Filter GPA >= 3.40 (5 rows remain)',
    descBn: 'GPA >= 3.40 ফিল্টার (৫টি সারি বাকি)',
    rowsNote: 'Nabila (3.20) dropped before grouping!',
    previewHeaders: ['Name', 'Dept', 'GPA'],
    previewRows: [
      ['Rahim', 'CSE', '3.80'],
      ['Karim', 'BBA', '3.40'],
      ['Sumaiya', 'CSE', '3.90'],
      ['Tanvir', 'CSE', '3.50'],
      ['Ayesha', 'BBA', '3.70'],
    ],
  },
  {
    num: 3,
    name: 'GROUP BY',
    descEn: 'Group remaining rows by Dept (2 groups)',
    descBn: 'Dept অনুযায়ী গ্রুপিং (২টি গ্রুপ)',
    rowsNote: 'CSE -> 3 students (avg 3.73), BBA -> 2 students (avg 3.55)',
    previewHeaders: ['Dept', 'Count', 'AVG(GPA)'],
    previewRows: [
      ['CSE', '3', '3.73'],
      ['BBA', '2', '3.55'],
    ],
  },
  {
    num: 4,
    name: 'HAVING',
    descEn: 'Keep groups with AVG(GPA) > 3.60',
    descBn: 'AVG(GPA) > 3.60 গ্রুপ রাখা',
    rowsNote: 'BBA (3.55) filtered out; only CSE passes!',
    previewHeaders: ['Dept', 'Count', 'AVG(GPA)'],
    previewRows: [['CSE', '3', '3.73']],
  },
  {
    num: 5,
    name: 'SELECT',
    descEn: 'Project Dept & aliased Avg_GPA',
    descBn: 'Dept ও Avg_GPA কলাম তৈরি',
    rowsNote: 'Alias Avg_GPA is created ONLY at this step.',
    previewHeaders: ['Department', 'Avg_GPA'],
    previewRows: [['CSE', '3.73']],
  },
  {
    num: 6,
    name: 'ORDER BY',
    descEn: 'Sort by Avg_GPA DESC',
    descBn: 'Avg_GPA DESC অনুযায়ী সাজানো',
    rowsNote: 'Aliases from SELECT CAN be used in ORDER BY!',
    previewHeaders: ['Department', 'Avg_GPA'],
    previewRows: [['CSE', '3.73']],
  },
  {
    num: 7,
    name: 'LIMIT',
    descEn: 'Slice top N rows (LIMIT 1)',
    descBn: 'সর্বোচ্চ N সারি নেওয়া',
    rowsNote: 'Final 1-row result returned to client.',
    previewHeaders: ['Department', 'Avg_GPA'],
    previewRows: [['CSE', '3.73']],
  },
];

export default function Lesson7AdvancedJoinsAndOrder() {
  const { language } = useLanguage();
  const [activeProblem, setActiveProblem] = useState<number>(1);
  const [activeExecStep, setActiveExecStep] = useState<number>(1);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isJoinPopupOpen, setIsJoinPopupOpen] = useState<boolean>(false);
  const [isExecPopupOpen, setIsExecPopupOpen] = useState<boolean>(false);
  const [isProblemPopupOpen, setIsProblemPopupOpen] = useState<boolean>(false);

  useEffect(() => {
    if (!isJoinPopupOpen && !isExecPopupOpen && !isProblemPopupOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsJoinPopupOpen(false);
        setIsExecPopupOpen(false);
        setIsProblemPopupOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isJoinPopupOpen, isExecPopupOpen, isProblemPopupOpen]);

  const handleCopy = (code: string, id: string) => {
    navigator.clipboard.writeText(code);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  const selfJoinSql = `SELECT 
    E.Name AS Employee, 
    COALESCE(M.Name, 'CEO / Top Level') AS Manager
FROM Employees E
LEFT JOIN Employees M 
ON E.Manager_ID = M.Employee_ID;`;

  const crossJoinSql = `SELECT Colors.Color, Sizes.Size 
FROM Colors 
CROSS JOIN Sizes;`;

  const antiJoinSql = `SELECT S.Name
FROM Students S
LEFT JOIN Enrollments E ON S.Student_ID = E.Student_ID
WHERE E.Student_ID IS NULL;`;

  const currentExec = EXEC_STEPS.find((s) => s.num === activeExecStep) || EXEC_STEPS[0];

  const problemsList = [
    {
      id: 1,
      tabEn: '2nd Highest GPA',
      tabBn: '২য় সর্বোচ্চ GPA',
      titleEn: 'Problem 1: Find the 2nd Highest GPA',
      titleBn: 'সমস্যা ১: ২য় সর্বোচ্চ GPA নির্ণয়',
      sql: `SELECT MAX(GPA) AS Second_Highest_GPA\nFROM Students\nWHERE GPA < (SELECT MAX(GPA) FROM Students);`,
      noteEn: 'Inner query finds 3.90 (highest). Outer query finds max GPA strictly below 3.90 => 3.80.',
      noteBn: 'ভেতরের কুয়েরি সর্বোচ্চ মান 3.90 বের করে। বাইরের কুয়েরি 3.90-এর চেয়ে ছোট সর্বোচ্চ মান => 3.80 বের করে।',
      headers: ['Second_Highest_GPA'],
      rows: [['3.80']],
    },
    {
      id: 2,
      tabEn: 'Highest GPA Student',
      tabBn: 'সর্বোচ্চ GPA শিক্ষার্থী',
      titleEn: 'Problem 2: Find Student(s) with Highest GPA',
      titleBn: 'সমস্যা ২: সর্বোচ্চ GPA পাওয়া শিক্ষার্থী',
      sql: `SELECT Name, GPA\nFROM Students\nWHERE GPA = (SELECT MAX(GPA) FROM Students);`,
      noteEn: 'Returns Sumaiya (3.90). Handles ties cleanly if multiple students share the top GPA.',
      noteBn: 'Sumaiya (3.90) রিটার্ন করে। একাধিক শিক্ষার্থীর সর্বোচ্চ GPA সমান হলেও সবাইকে দেখাবে।',
      headers: ['Name', 'GPA'],
      rows: [['Sumaiya', '3.90']],
    },
    {
      id: 3,
      tabEn: 'Depts with >1 Student',
      tabBn: '১+ শিক্ষার্থীযুক্ত Dept',
      titleEn: 'Problem 3: Find Departments with > 1 Student',
      titleBn: 'সমস্যা ৩: ১ জনের বেশি শিক্ষার্থী থাকা ডিপার্টমেন্ট',
      sql: `SELECT Department, COUNT(*) AS Total_Students\nFROM Students\nGROUP BY Department\nHAVING COUNT(*) > 1;`,
      noteEn: 'Returns CSE (3) and BBA (2). EEE (1 student) is filtered out by HAVING.',
      noteBn: 'CSE (৩ জন) ও BBA (২ জন) রিটার্ন করে। EEE (১ জন) HAVING দ্বারা বাদ পড়ে।',
      headers: ['Department', 'Total_Students'],
      rows: [
        ['CSE', '3'],
        ['BBA', '2'],
      ],
    },
    {
      id: 4,
      tabEn: 'Relational Division (ALL Courses)',
      tabBn: 'সব কোর্স নেওয়া (Relational Division)',
      titleEn: 'Problem 4: Relational Division (Double NOT EXISTS)',
      titleBn: 'সমস্যা ৪: রিলেশনাল ডিভিশন (Double NOT EXISTS)',
      isCrucial: true,
      sql: `SELECT S.Name FROM Students S\nWHERE NOT EXISTS (\n    SELECT 1 FROM Courses C\n    WHERE NOT EXISTS (\n        SELECT 1 FROM Enrollments E\n        WHERE E.Student_ID = S.Student_ID\n          AND E.Course_ID = C.Course_ID\n    )\n);`,
      noteEn: 'Logic: "Find student S for whom NO course C exists that S has NOT enrolled in." (0 rows on sample data since max 2 of 4 courses are taken. Alt: GROUP BY Student_ID HAVING COUNT(DISTINCT Course_ID) = (SELECT COUNT(*) FROM Courses)).',
      noteBn: 'যুক্তি: "এমন শিক্ষার্থী S খোঁজো যার জন্য এমন কোনো কোর্স C নেই যাতে S এনরোল করেনি।" (স্যাম্পল ডেটায় ০ সারি, কারণ কেউ ৪টি কোর্সের সবগুলো নেয়নি।)',
      headers: ['Name'],
      rows: [],
    },
  ];

  const currentProblem = problemsList.find((p) => p.id === activeProblem) || problemsList[0];

  return (
    <>
      {/* PART 11: ADVANCED JOIN PRACTICE (SELF JOIN & CROSS JOIN) */}
      <section className="bg-[#0d1117] border border-white/[0.08] rounded-2xl p-6 space-y-5">
        <div className="flex items-center justify-between gap-3 border-b border-white/[0.08] pb-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-white/[0.04] text-zinc-300 border border-white/[0.08]">
              <GitMerge className="w-4 h-4 stroke-[1.5]" />
            </div>
            <div>
              <span className="text-[11px] font-mono text-zinc-400">
                {language === 'bn' ? 'পার্ট ১১ • SELF ও CROSS JOIN' : 'Part 11 • SELF & CROSS JOIN'}
              </span>
              <h2 className="text-lg font-semibold text-zinc-100 mt-0.5">
                <DualText
                  as="span"
                  en="Advanced JOIN Practice: SELF JOIN & CROSS JOIN"
                  bn="অ্যাডভান্সড JOIN অনুশীলন: SELF JOIN ও CROSS JOIN"
                />
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsJoinPopupOpen(true)}
            title={language === 'bn' ? 'পপ-আপ ভিউ' : 'Open Popup View'}
            className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#131824] hover:bg-[#1a2130] border border-white/[0.08] text-[11px] font-mono text-zinc-300 hover:text-cyan-300 transition-colors cursor-pointer shrink-0"
          >
            <Maximize2 className="w-3 h-3 stroke-[1.5]" />
            <span>{language === 'bn' ? 'পপ-আপ' : 'Pop-up'}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl bg-[#131824] border border-white/[0.08] space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-medium text-purple-300">11.1 SELF JOIN (Hierarchy)</span>
              <button
                type="button"
                onClick={() => handleCopy(selfJoinSql, 'self')}
                className="px-2 py-1 rounded bg-[#0a0d14] hover:bg-white/[0.06] border border-white/[0.08] text-zinc-300 text-[10px] font-mono flex items-center gap-1 cursor-pointer"
              >
                {copiedId === 'self' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                <span>{copiedId === 'self' ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
            <DualText
              as="p"
              className="text-xs text-zinc-300 font-sans"
              en="Joining a table to itself using two distinct aliases to model hierarchies (e.g. Employee -> Manager)."
              bn="একই টেবিলকে দুটি আলাদা Alias দিয়ে নিজের সাথেই Join করে হায়ারার্কি (যেমন Employee ও Manager) দেখানো।"
            />
            <pre className="p-3 bg-[#0a0d14] border border-white/[0.06] rounded-lg text-xs font-mono text-emerald-400 overflow-x-auto">
              {selfJoinSql}
            </pre>
            <div className="rounded-lg border border-white/[0.08] bg-[#0a0d14] overflow-hidden">
              <div className="px-3 py-1.5 bg-[#0d1117] border-b border-white/[0.08] text-[10px] font-mono text-zinc-400">
                Illustrative Output (Employees: 1=Rahim [Mgr: NULL], 2=Karim [Mgr: 1])
              </div>
              <table className="w-full text-[11px] font-mono text-left">
                <thead className="text-zinc-400 border-b border-white/[0.06]">
                  <tr><th className="px-3 py-1">Employee</th><th className="px-3 py-1">Manager</th></tr>
                </thead>
                <tbody className="divide-y divide-white/[0.05]">
                  <tr><td className="px-3 py-1 font-sans text-zinc-100">Rahim</td><td className="px-3 py-1 text-amber-300">CEO / Top Level</td></tr>
                  <tr><td className="px-3 py-1 font-sans text-zinc-100">Karim</td><td className="px-3 py-1 text-cyan-300">Rahim</td></tr>
                </tbody>
              </table>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[#131824] border border-white/[0.08] space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-medium text-cyan-300">11.2 CROSS JOIN (Cartesian Product)</span>
              <button
                type="button"
                onClick={() => handleCopy(crossJoinSql, 'cross')}
                className="px-2 py-1 rounded bg-[#0a0d14] hover:bg-white/[0.06] border border-white/[0.08] text-zinc-300 text-[10px] font-mono flex items-center gap-1 cursor-pointer"
              >
                {copiedId === 'cross' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                <span>{copiedId === 'cross' ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
            <DualText
              as="p"
              className="text-xs text-zinc-300 font-sans"
              en="Produces every possible combination of rows from two tables (N x M rows)."
              bn="দুটি টেবিলের প্রতিটি সারির সম্ভাব্য সব জোড়া তৈরি করে (N x M সংখ্যক সারি)।"
            />
            <pre className="p-3 bg-[#0a0d14] border border-white/[0.06] rounded-lg text-xs font-mono text-emerald-400 overflow-x-auto">
              {crossJoinSql}
            </pre>
            <div className="rounded-lg border border-white/[0.08] bg-[#0a0d14] overflow-hidden">
              <div className="px-3 py-1.5 bg-[#0d1117] border-b border-white/[0.08] text-[10px] font-mono text-zinc-400">
                Illustrative Output ([Red, Blue] × [S, M] = 4 rows)
              </div>
              <table className="w-full text-[11px] font-mono text-left">
                <thead className="text-zinc-400 border-b border-white/[0.06]">
                  <tr><th className="px-3 py-1">Color</th><th className="px-3 py-1">Size</th></tr>
                </thead>
                <tbody className="divide-y divide-white/[0.05] text-zinc-200">
                  <tr><td className="px-3 py-1 text-cyan-300">Red</td><td className="px-3 py-1">S</td></tr>
                  <tr><td className="px-3 py-1 text-cyan-300">Red</td><td className="px-3 py-1">M</td></tr>
                  <tr><td className="px-3 py-1 text-purple-300">Blue</td><td className="px-3 py-1">S</td></tr>
                  <tr><td className="px-3 py-1 text-purple-300">Blue</td><td className="px-3 py-1">M</td></tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[#131824] border border-white/[0.08] space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-mono font-medium text-cyan-300">11.3 Anti-Join (LEFT JOIN ... WHERE IS NULL)</span>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-mono text-zinc-400">Output: 0 rows (all 101–106 enrolled)</span>
              <button
                type="button"
                onClick={() => handleCopy(antiJoinSql, 'anti')}
                className="px-2 py-1 rounded bg-[#0a0d14] hover:bg-white/[0.06] border border-white/[0.08] text-zinc-300 text-[10px] font-mono flex items-center gap-1 cursor-pointer"
              >
                {copiedId === 'anti' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                <span>{copiedId === 'anti' ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
          </div>
          <DualText
            as="p"
            className="text-xs text-zinc-400 font-sans"
            en="Find rows in the left table that have zero matches in the right table by filtering for NULL on the right primary key after a LEFT JOIN."
            bn="LEFT JOIN করার পর ডান টেবিলের প্রাইমারি কি NULL কিনা ফিল্টার করে ডান টেবিলে মিল নেই এমন সারি খুঁজে বের করা যায়।"
          />
          <pre className="p-3 bg-[#0a0d14] border border-white/[0.06] rounded-lg text-xs font-mono text-emerald-400 overflow-x-auto">
            {antiJoinSql}
          </pre>
        </div>

        {isJoinPopupOpen && (
          <div
            onClick={() => setIsJoinPopupOpen(false)}
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-2xl bg-[#0d1117] border border-white/[0.12] shadow-2xl p-6 space-y-4"
            >
              <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
                <div>
                  <span className="text-[11px] font-mono text-cyan-300">
                    {language === 'bn' ? 'পার্ট ১১ • SELF ও CROSS JOIN' : 'Part 11 • SELF & CROSS JOIN'}
                  </span>
                  <h3 className="text-base font-semibold text-zinc-100 mt-0.5">
                    <DualText
                      as="span"
                      en="Advanced JOIN Practice: SELF JOIN & CROSS JOIN"
                      bn="অ্যাডভান্সড JOIN অনুশীলন: SELF JOIN ও CROSS JOIN"
                    />
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setIsJoinPopupOpen(false)}
                  aria-label="Close popup"
                  className="p-1.5 rounded-lg bg-[#131824] hover:bg-[#1a2130] border border-white/[0.08] text-zinc-300 hover:text-white transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4 stroke-[1.5]" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-[#131824] border border-white/[0.08] space-y-2">
                  <span className="text-xs font-mono font-medium text-purple-300">11.1 SELF JOIN</span>
                  <pre className="p-3 bg-[#0a0d14] border border-white/[0.06] rounded-lg text-sm font-mono text-emerald-400 overflow-x-auto">{selfJoinSql}</pre>
                </div>
                <div className="p-4 rounded-xl bg-[#131824] border border-white/[0.08] space-y-2">
                  <span className="text-xs font-mono font-medium text-cyan-300">11.2 CROSS JOIN</span>
                  <pre className="p-3 bg-[#0a0d14] border border-white/[0.06] rounded-lg text-sm font-mono text-emerald-400 overflow-x-auto">{crossJoinSql}</pre>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-[#131824] border border-white/[0.08] space-y-2">
                <span className="text-xs font-mono font-medium text-cyan-300">11.3 Anti-Join (LEFT JOIN ... WHERE IS NULL)</span>
                <pre className="p-3 bg-[#0a0d14] border border-white/[0.06] rounded-lg text-sm font-mono text-emerald-400 overflow-x-auto">{antiJoinSql}</pre>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* PART 12: SQL LOGICAL QUERY EXECUTION ORDER + CONDITIONAL PIVOT */}
      <section className="bg-[#0d1117] border border-white/[0.08] rounded-2xl p-6 space-y-5">
        <div className="flex items-center justify-between gap-3 border-b border-white/[0.08] pb-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-white/[0.04] text-zinc-300 border border-white/[0.08]">
              <ListOrdered className="w-4 h-4 stroke-[1.5]" />
            </div>
            <div>
              <span className="text-[11px] font-mono text-zinc-400">
                {language === 'bn' ? 'পার্ট ১২ • এক্সিকিউশন অর্ডার ও পিভট CASE WHEN' : 'Part 12 • Execution Order & Pivot CASE WHEN'}
              </span>
              <h2 className="text-lg font-semibold text-zinc-100 mt-0.5">
                <DualText as="span" en="SQL Logical Execution Order Simulator & Conditional Pivot" bn="SQL লজিক্যাল এক্সিকিউশন সিমুলেটর ও কন্ডিশনাল পিভট" />
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsExecPopupOpen(true)}
            title={language === 'bn' ? 'পপ-আপ ভিউ' : 'Open Popup View'}
            className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#131824] hover:bg-[#1a2130] border border-white/[0.08] text-[11px] font-mono text-zinc-300 hover:text-cyan-300 transition-colors cursor-pointer shrink-0"
          >
            <Maximize2 className="w-3 h-3 stroke-[1.5]" />
            <span>{language === 'bn' ? 'পপ-আপ' : 'Pop-up'}</span>
          </button>
        </div>

        <div className="p-4 rounded-xl bg-amber-950/20 border border-amber-500/30 text-xs text-amber-300 space-y-1">
          <strong className="font-bold flex items-center gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5" />
            <DualText
              as="span"
              en="Why You Cannot Use a SELECT Alias in WHERE:"
              bn="কেন WHERE ক্লজে SELECT-এর Alias ব্যবহার করা যায় না:"
            />
          </strong>
          <DualText
            as="p"
            className="text-[11px] text-zinc-300 font-sans"
            en="FROM and WHERE execute BEFORE SELECT runs. Window functions (OVER) run AFTER HAVING and BEFORE ORDER BY—which is why you cannot filter ROW_NUMBER() in WHERE and must wrap it in a CTE."
            bn="SELECT চলার আগেই FROM এবং WHERE এক্সিকিউট হয়। আর Window Function (OVER) চলে HAVING-এর পরে ও ORDER BY-এর আগে—তাই WHERE-এ ROW_NUMBER() ব্যবহার করা যায় না, CTE দরকার হয়।"
          />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
          {EXEC_STEPS.map((s) => (
            <button
              key={s.num}
              type="button"
              onClick={() => setActiveExecStep(s.num)}
              className={`p-3 rounded-xl border text-center space-y-1 cursor-pointer transition-colors ${
                activeExecStep === s.num
                  ? 'bg-amber-500/15 border-amber-500/40 text-zinc-100'
                  : 'bg-[#131824] border-white/[0.08] text-zinc-400 hover:text-zinc-100'
              }`}
            >
              <span className="w-5 h-5 rounded-full bg-cyan-500/20 text-cyan-300 text-[10px] font-mono font-bold flex items-center justify-center mx-auto">
                {s.num}
              </span>
              <div className="text-xs font-mono font-bold text-white">{s.name}</div>
              <div className="text-[10px] text-zinc-400">{language === 'bn' ? s.descBn : s.descEn}</div>
            </button>
          ))}
        </div>

        {/* Live Pipeline Stage Preview */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-stretch">
          <div className="p-4 rounded-xl bg-[#0a0d14] border border-white/[0.08] space-y-2">
            <span className="text-[10px] font-mono uppercase text-amber-300 font-bold">
              Active Stage: {currentExec.num}. {currentExec.name}
            </span>
            <pre className="p-3 rounded-lg bg-[#131824] border border-white/[0.06] text-xs font-mono text-zinc-400 overflow-x-auto leading-relaxed">
              <span className={activeExecStep === 5 ? 'text-emerald-400 font-bold' : ''}>SELECT Department, AVG(GPA) AS Avg_GPA</span>{'\n'}
              <span className={activeExecStep === 1 ? 'text-emerald-400 font-bold' : ''}>FROM Students</span>{'\n'}
              <span className={activeExecStep === 2 ? 'text-emerald-400 font-bold' : ''}>WHERE GPA &gt;= 3.40</span>{'\n'}
              <span className={activeExecStep === 3 ? 'text-emerald-400 font-bold' : ''}>GROUP BY Department</span>{'\n'}
              <span className={activeExecStep === 4 ? 'text-emerald-400 font-bold' : ''}>HAVING AVG(GPA) &gt; 3.60</span>{'\n'}
              <span className={activeExecStep === 6 ? 'text-emerald-400 font-bold' : ''}>ORDER BY Avg_GPA DESC</span>{'\n'}
              <span className={activeExecStep === 7 ? 'text-emerald-400 font-bold' : ''}>LIMIT 1;</span>
            </pre>
            <p className="text-[11px] font-mono text-cyan-300">{currentExec.rowsNote}</p>
          </div>

          <div className="rounded-xl bg-[#0a0d14] border border-white/[0.08] overflow-hidden">
            <div className="px-3.5 py-2 bg-[#131824] border-b border-white/[0.08] text-[11px] font-mono text-emerald-300 font-medium">
              Pipeline State After {currentExec.name}
            </div>
            <table className="w-full text-xs font-mono text-left">
              <thead className="text-cyan-300 border-b border-white/[0.06]">
                <tr>
                  {currentExec.previewHeaders.map((h) => (
                    <th key={h} className="px-3.5 py-2">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.05] text-zinc-200 tabular-nums">
                {currentExec.previewRows.map((row, rIdx) => (
                  <tr key={rIdx}>
                    {row.map((cell, cIdx) => (
                      <td key={cIdx} className="px-3.5 py-1.5">{cell}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Conditional Pivot Aggregation (No duplicate of Part 10) */}
        <div className="p-4 rounded-xl bg-[#131824] border border-white/[0.08] space-y-3">
          <div className="flex items-center gap-2 text-xs font-mono font-medium text-purple-300">
            <Filter className="w-4 h-4 stroke-[1.5]" />
            <DualText
              as="span"
              en="Conditional Pivot Aggregation (SUM + CASE WHEN)"
              bn="কন্ডিশনাল পিভট গণনা (SUM + CASE WHEN)"
            />
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 items-stretch">
            <pre className="p-3 bg-[#0a0d14] border border-white/[0.06] rounded-lg text-xs font-mono text-emerald-400 overflow-x-auto flex items-center">
{`SELECT Department,
  SUM(CASE WHEN GPA >= 3.80 THEN 1 ELSE 0 END) AS Dean_Count,
  COUNT(*) AS Total_Students
FROM Students
GROUP BY Department;`}
            </pre>
            <div className="rounded-lg border border-white/[0.08] bg-[#0a0d14] overflow-hidden">
              <div className="px-3 py-1.5 bg-[#0d1117] border-b border-white/[0.08] text-[10px] font-mono text-zinc-400">
                Output (3 departments)
              </div>
              <table className="w-full text-xs font-mono text-left">
                <thead className="text-zinc-400 border-b border-white/[0.06]">
                  <tr>
                    <th className="py-1.5 px-3">Department</th>
                    <th className="py-1.5 px-3">Dean_Count</th>
                    <th className="py-1.5 px-3">Total_Students</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.05] text-zinc-200 tabular-nums">
                  <tr><td className="py-1.5 px-3 text-cyan-300">CSE</td><td className="py-1.5 px-3 text-emerald-400">2</td><td className="py-1.5 px-3">3</td></tr>
                  <tr><td className="py-1.5 px-3 text-cyan-300">BBA</td><td className="py-1.5 px-3 text-zinc-400">0</td><td className="py-1.5 px-3">2</td></tr>
                  <tr><td className="py-1.5 px-3 text-cyan-300">EEE</td><td className="py-1.5 px-3 text-zinc-400">0</td><td className="py-1.5 px-3">1</td></tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {isExecPopupOpen && (
          <div
            onClick={() => setIsExecPopupOpen(false)}
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-5xl max-h-[90vh] overflow-y-auto rounded-2xl bg-[#0d1117] border border-white/[0.12] shadow-2xl p-6 space-y-4"
            >
              <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
                <div>
                  <span className="text-[11px] font-mono text-amber-300">
                    {language === 'bn' ? 'পার্ট ১২ • এক্সিকিউশন অর্ডার' : 'Part 12 • Execution Order'}
                  </span>
                  <h3 className="text-base font-semibold text-zinc-100 mt-0.5">
                    <DualText as="span" en="SQL Logical Execution Order Simulator" bn="SQL লজিক্যাল এক্সিকিউশন সিমুলেটর" />
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setIsExecPopupOpen(false)}
                  aria-label="Close popup"
                  className="p-1.5 rounded-lg bg-[#131824] hover:bg-[#1a2130] border border-white/[0.08] text-zinc-300 hover:text-white transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4 stroke-[1.5]" />
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
                {EXEC_STEPS.map((s) => (
                  <button
                    key={s.num}
                    type="button"
                    onClick={() => setActiveExecStep(s.num)}
                    className={`p-2.5 rounded-xl border text-center space-y-1 cursor-pointer transition-colors ${
                      activeExecStep === s.num
                        ? 'bg-amber-500/15 border-amber-500/40 text-zinc-100'
                        : 'bg-[#131824] border-white/[0.08] text-zinc-400 hover:text-zinc-100'
                    }`}
                  >
                    <div className="text-xs font-mono font-bold text-white">{s.num}. {s.name}</div>
                    <div className="text-[10px] text-zinc-400">{language === 'bn' ? s.descBn : s.descEn}</div>
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <pre className="p-4 rounded-xl bg-[#0a0d14] border border-white/[0.08] text-sm font-mono text-zinc-400 overflow-x-auto leading-relaxed">
                  <span className={activeExecStep === 5 ? 'text-emerald-400 font-bold' : ''}>SELECT Department, AVG(GPA) AS Avg_GPA</span>{'\n'}
                  <span className={activeExecStep === 1 ? 'text-emerald-400 font-bold' : ''}>FROM Students</span>{'\n'}
                  <span className={activeExecStep === 2 ? 'text-emerald-400 font-bold' : ''}>WHERE GPA &gt;= 3.40</span>{'\n'}
                  <span className={activeExecStep === 3 ? 'text-emerald-400 font-bold' : ''}>GROUP BY Department</span>{'\n'}
                  <span className={activeExecStep === 4 ? 'text-emerald-400 font-bold' : ''}>HAVING AVG(GPA) &gt; 3.60</span>{'\n'}
                  <span className={activeExecStep === 6 ? 'text-emerald-400 font-bold' : ''}>ORDER BY Avg_GPA DESC</span>{'\n'}
                  <span className={activeExecStep === 7 ? 'text-emerald-400 font-bold' : ''}>LIMIT 1;</span>
                </pre>

                <div className="rounded-xl bg-[#0a0d14] border border-white/[0.08] overflow-hidden">
                  <div className="px-4 py-2 bg-[#131824] border-b border-white/[0.08] text-xs font-mono text-emerald-300">
                    Pipeline State After {currentExec.name}
                  </div>
                  <table className="w-full text-sm font-mono text-left">
                    <thead className="text-cyan-300 border-b border-white/[0.06] text-xs">
                      <tr>
                        {currentExec.previewHeaders.map((h) => (
                          <th key={h} className="px-4 py-2">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.05] text-zinc-200 tabular-nums">
                      {currentExec.previewRows.map((row, rIdx) => (
                        <tr key={rIdx}>
                          {row.map((cell, cIdx) => (
                            <td key={cIdx} className="px-4 py-2">{cell}</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* PART 13: ADVANCED PROBLEM SOLVING & RELATIONAL DIVISION */}
      <section className="bg-[#0d1117] border border-white/[0.08] rounded-2xl p-6 space-y-5">
        <div className="flex items-center justify-between gap-3 border-b border-white/[0.08] pb-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-white/[0.04] text-zinc-300 border border-white/[0.08]">
              <Workflow className="w-4 h-4 stroke-[1.5]" />
            </div>
            <div>
              <span className="text-[11px] font-mono text-zinc-400">
                {language === 'bn' ? 'পার্ট ১৩ • রিলেশনাল ডিভিশন ও সমস্যা সমাধান' : 'Part 13 • Problem Solving'}
              </span>
              <h2 className="text-lg font-semibold text-zinc-100 mt-0.5">
                <DualText
                  as="span"
                  en="Advanced Problem Solving & Relational Division"
                  bn="অ্যাডভান্সড সমস্যা সমাধান ও Relational Division"
                />
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsProblemPopupOpen(true)}
            title={language === 'bn' ? 'পপ-আপ ভিউ' : 'Open Popup View'}
            className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#131824] hover:bg-[#1a2130] border border-white/[0.08] text-[11px] font-mono text-zinc-300 hover:text-cyan-300 transition-colors cursor-pointer shrink-0"
          >
            <Maximize2 className="w-3 h-3 stroke-[1.5]" />
            <span>{language === 'bn' ? 'পপ-আপ' : 'Pop-up'}</span>
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          {problemsList.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setActiveProblem(p.id)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-mono font-medium cursor-pointer transition-colors ${
                activeProblem === p.id
                  ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/40'
                  : 'bg-[#131824] text-zinc-400 hover:text-zinc-100 border border-white/[0.08]'
              }`}
            >
              {language === 'bn' ? p.tabBn : p.tabEn}
            </button>
          ))}
        </div>

        <div className="p-4 rounded-xl bg-[#131824] border border-white/[0.08] space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className={`text-xs font-mono font-medium ${currentProblem.isCrucial ? 'text-purple-300' : 'text-cyan-300'}`}>
              <DualText as="span" en={currentProblem.titleEn} bn={currentProblem.titleBn} />
            </span>
            {currentProblem.isCrucial && (
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-purple-500/15 border border-purple-500/30 text-purple-300">
                {language === 'bn' ? 'গুরুত্বপূর্ণ টপিক' : 'Crucial Topic'}
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 items-stretch">
            <div className="relative">
              <button
                type="button"
                onClick={() => handleCopy(currentProblem.sql, `prob-${currentProblem.id}`)}
                className="absolute top-2.5 right-2.5 px-2 py-1 rounded bg-[#131824] hover:bg-white/[0.06] border border-white/[0.08] text-zinc-300 text-[10px] font-mono flex items-center gap-1 cursor-pointer"
              >
                {copiedId === `prob-${currentProblem.id}` ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                <span>{copiedId === `prob-${currentProblem.id}` ? 'Copied' : 'Copy'}</span>
              </button>
              <pre className="p-3.5 h-full bg-[#0a0d14] border border-white/[0.06] rounded-lg text-xs font-mono text-emerald-400 overflow-x-auto flex items-center">
                {currentProblem.sql}
              </pre>
            </div>

            <div className="rounded-lg border border-white/[0.08] bg-[#0a0d14] overflow-hidden">
              <div className="px-3 py-1.5 bg-[#0d1117] border-b border-white/[0.08] text-[11px] font-mono text-zinc-400 flex items-center justify-between">
                <span>Output</span>
                <span className="text-emerald-400">{currentProblem.rows.length} {currentProblem.rows.length === 1 ? 'row' : 'rows'}</span>
              </div>
              <table className="w-full text-xs font-mono text-left">
                <thead className="text-zinc-400 border-b border-white/[0.06]">
                  <tr>
                    {currentProblem.headers.map((h) => (
                      <th key={h} className="py-1.5 px-3">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.05] text-zinc-200 tabular-nums">
                  {currentProblem.rows.length > 0 ? (
                    currentProblem.rows.map((r, i) => (
                      <tr key={i}>
                        {r.map((cell, ci) => (
                          <td key={ci} className={`py-1.5 px-3 ${ci === r.length - 1 ? 'text-emerald-400' : 'text-zinc-100 font-sans'}`}>
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={currentProblem.headers.length} className="py-3 px-3 text-zinc-400 text-[11px] font-sans">
                        {language === 'bn'
                          ? '০টি সারি (প্র্যাকটিস ডেটায় কোনো শিক্ষার্থী ৪টি কোর্সের সবগুলো নেয়নি)'
                          : '0 rows (no student in sample data is enrolled in all 4 courses)'}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <DualText
            as="p"
            className="text-xs text-zinc-300 leading-relaxed font-sans"
            en={currentProblem.noteEn}
            bn={currentProblem.noteBn}
          />
        </div>

        {isProblemPopupOpen && (
          <div
            onClick={() => setIsProblemPopupOpen(false)}
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-2xl bg-[#0d1117] border border-white/[0.12] shadow-2xl p-6 space-y-4"
            >
              <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
                <div>
                  <span className="text-[11px] font-mono text-cyan-300">
                    {language === 'bn' ? 'পার্ট ১৩ • রিলেশনাল ডিভিশন ও সমস্যা সমাধান' : 'Part 13 • Problem Solving'}
                  </span>
                  <h3 className="text-base font-semibold text-zinc-100 mt-0.5">
                    <DualText
                      as="span"
                      en="Advanced Problem Solving & Relational Division"
                      bn="অ্যাডভান্সড সমস্যা সমাধান ও Relational Division"
                    />
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setIsProblemPopupOpen(false)}
                  aria-label="Close popup"
                  className="p-1.5 rounded-lg bg-[#131824] hover:bg-[#1a2130] border border-white/[0.08] text-zinc-300 hover:text-white transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4 stroke-[1.5]" />
                </button>
              </div>

              <div className="flex flex-wrap gap-2">
                {problemsList.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setActiveProblem(p.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-mono font-medium cursor-pointer transition-colors ${
                      activeProblem === p.id
                        ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/40'
                        : 'bg-[#131824] text-zinc-400 hover:text-zinc-100 border border-white/[0.08]'
                    }`}
                  >
                    {language === 'bn' ? p.tabBn : p.tabEn}
                  </button>
                ))}
              </div>

              <pre className="p-4 bg-[#0a0d14] border border-white/[0.08] rounded-xl text-sm font-mono text-emerald-400 overflow-x-auto leading-relaxed">
                {currentProblem.sql}
              </pre>

              <DualText
                as="p"
                className="text-xs text-zinc-300 leading-relaxed font-sans"
                en={currentProblem.noteEn}
                bn={currentProblem.noteBn}
              />
            </div>
          </div>
        )}
      </section>
    </>
  );
}
