'use client';

import React, { useState, useEffect } from 'react';
import { AlertOctagon, AlertTriangle, Trash2, XCircle, Maximize2, X } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import DualText from '@/components/DualText';

type AnomalyType = 'insertion' | 'update' | 'deletion';

export default function Lesson8Part2Anomalies() {
  const { language } = useLanguage();
  const [activeAnomaly, setActiveAnomaly] = useState<AnomalyType>('insertion');
  const [anomalySimulated, setAnomalySimulated] = useState<boolean>(false);
  const [isPopupOpen, setIsPopupOpen] = useState<boolean>(false);

  useEffect(() => {
    if (!isPopupOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsPopupOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isPopupOpen]);

  const renderSimulator = (isModal = false) => (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        {[
          { id: 'insertion' as const, titleEn: '2.1 Insertion Anomaly', titleBn: '২.১ Insertion অ্যানোমালি', descEn: 'Cannot insert without unrelated data', descBn: 'অন্য ডেটা ছাড়া ইনসার্ট করা যায় না' },
          { id: 'update' as const, titleEn: '2.2 Update Anomaly', titleBn: '২.২ Update অ্যানোমালি', descEn: 'Inconsistent partial batch updates', descBn: 'আংশিক আপডেটে অসঙ্গতি তৈরি হয়' },
          { id: 'deletion' as const, titleEn: '2.3 Deletion Anomaly', titleBn: '২.৩ Deletion অ্যানোমালি', descEn: 'Deleting a row destroys other facts', descBn: 'একটি সারি মুছলে অন্য তথ্যও হারিয়ে যায়' },
        ].map((a) => (
          <button
            key={a.id}
            type="button"
            onClick={() => {
              setActiveAnomaly(a.id);
              setAnomalySimulated(false);
            }}
            className={`p-3 rounded-xl text-left border transition-colors cursor-pointer ${
              activeAnomaly === a.id
                ? 'bg-cyan-500/10 border-cyan-500/40 text-zinc-100'
                : 'bg-[#131824] border-white/[0.08] text-zinc-400 hover:text-zinc-100'
            }`}
          >
            <div className="text-xs font-mono font-medium">{language === 'bn' ? a.titleBn : a.titleEn}</div>
            <div className="text-[11px] text-zinc-400 mt-0.5">{language === 'bn' ? a.descBn : a.descEn}</div>
          </button>
        ))}
      </div>

      <div className="p-4 rounded-xl bg-[#131824] border border-white/[0.08] space-y-4">
        {activeAnomaly === 'insertion' && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-mono font-medium text-rose-300">Insertion Anomaly</span>
              <span className="text-[11px] font-mono text-zinc-400">Scenario: Adding a Brand New Course</span>
            </div>
            <DualText
              as="p"
              className="text-xs text-zinc-300 font-sans leading-relaxed"
              en={<>The university introduces <code className="text-cyan-300">C03: Artificial Intelligence</code>, but no student has enrolled yet.</>}
              bn={<>বিশ্ববিদ্যালয় <code className="text-cyan-300">C03: Artificial Intelligence</code> নামে নতুন কোর্স চালু করেছে, কিন্তু এখনো কোনো শিক্ষার্থী ভর্তি হয়নি।</>}
            />
            <pre className={`p-3 bg-[#0a0d14] border border-white/[0.06] rounded-lg font-mono text-emerald-400 overflow-x-auto ${isModal ? 'text-sm' : 'text-xs'}`}>
              {`INSERT INTO Student_Course (Student_ID, Student_Name, Course_ID, Course_Name)\nVALUES (NULL, NULL, 'C03', 'AI');`}
            </pre>
            <button
              type="button"
              onClick={() => setAnomalySimulated(true)}
              className="px-3.5 py-1.5 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 border border-rose-500/40 text-rose-200 font-mono text-xs font-medium cursor-pointer transition-colors"
            >
              {language === 'bn' ? 'ইনসার্ট সিমুলেট করুন' : 'Simulate Insert Operation'}
            </button>
            {anomalySimulated && (
              <div className="space-y-3">
                <div className="overflow-x-auto rounded-lg border border-rose-500/30 bg-[#0a0d14]">
                  <table className="w-full text-[11px] font-mono text-left">
                    <thead className="bg-[#0d1117] text-zinc-400 border-b border-white/[0.06]">
                      <tr>
                        <th className="py-1.5 px-3">Student_ID (PK)</th>
                        <th className="py-1.5 px-3">Student_Name</th>
                        <th className="py-1.5 px-3">Course_ID (PK)</th>
                        <th className="py-1.5 px-3">Course_Name</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="bg-rose-500/15 text-rose-300">
                        <td className="py-1.5 px-3 font-bold">NULL ✗</td>
                        <td className="py-1.5 px-3">NULL</td>
                        <td className="py-1.5 px-3">C03</td>
                        <td className="py-1.5 px-3">AI</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                <div className="p-3.5 rounded-xl bg-rose-950/30 border border-rose-500/30 space-y-1.5">
                  <div className="flex items-center gap-2 text-rose-300 font-medium text-xs font-mono">
                    <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
                    <span>ERROR 1048 (23000): Column &apos;Student_ID&apos; cannot be null!</span>
                  </div>
                  <DualText
                    as="p"
                    className="text-[11px] text-zinc-300 font-sans"
                    en="Because Student_ID is part of the Primary Key, it cannot be NULL. You cannot add the course without inventing a fake student."
                    bn="Student_ID প্রাইমারি কি-এর অংশ হওয়ায় NULL হতে পারে না। ভুয়া শিক্ষার্থী ছাড়া নতুন কোর্স যোগ করাই সম্ভব হচ্ছে না!"
                  />
                  <DualText
                    as="p"
                    className="text-[11px] text-emerald-300 font-sans font-medium"
                    en="✓ Fix: Store courses in an independent Courses table."
                    bn="✓ সমাধান: কোর্সের তথ্য আলাদা Courses টেবিলে রাখুন।"
                  />
                </div>
              </div>
            )}
          </div>
        )}

        {activeAnomaly === 'update' && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-mono font-medium text-amber-300">Update Anomaly</span>
              <span className="text-[11px] font-mono text-zinc-400">Scenario: Renaming &apos;Database&apos; to &apos;DBMS&apos;</span>
            </div>
            <DualText
              as="p"
              className="text-xs text-zinc-300 font-sans leading-relaxed"
              en="Course C01 appears in multiple student rows. Renaming it requires updating every matching row."
              bn="Course C01 একাধিক সারিতে আছে। নাম পরিবর্তন করতে হলে সবগুলো সারিই আপডেট করতে হবে।"
            />
            <pre className={`p-3 bg-[#0a0d14] border border-white/[0.06] rounded-lg font-mono text-emerald-400 overflow-x-auto ${isModal ? 'text-sm' : 'text-xs'}`}>
              {`UPDATE Student_Course\nSET Course_Name = 'DBMS'\nWHERE Course_ID = 'C01';`}
            </pre>
            <button
              type="button"
              onClick={() => setAnomalySimulated(true)}
              className="px-3.5 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-200 font-mono text-xs font-medium cursor-pointer transition-colors"
            >
              {language === 'bn' ? 'আংশিক আপডেট সিমুলেট করুন' : 'Simulate Incomplete Batch Update'}
            </button>
            {anomalySimulated && (
              <div className="space-y-3">
                <div className="overflow-x-auto rounded-lg border border-amber-500/30 bg-[#0a0d14]">
                  <table className="w-full text-[11px] font-mono text-left">
                    <thead className="bg-[#0d1117] text-zinc-400 border-b border-white/[0.06]">
                      <tr>
                        <th className="py-1.5 px-3">Student_ID</th>
                        <th className="py-1.5 px-3">Student_Name</th>
                        <th className="py-1.5 px-3">Course_ID</th>
                        <th className="py-1.5 px-3">Course_Name</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.05]">
                      <tr>
                        <td className="py-1.5 px-3 text-cyan-300">101</td>
                        <td className="py-1.5 px-3 font-sans text-zinc-100">Rahim</td>
                        <td className="py-1.5 px-3 text-amber-300">C01</td>
                        <td className="py-1.5 px-3 text-emerald-300">DBMS (Updated ✓)</td>
                      </tr>
                      <tr className="bg-amber-500/10">
                        <td className="py-1.5 px-3 text-cyan-300">102</td>
                        <td className="py-1.5 px-3 font-sans text-zinc-100">Karim</td>
                        <td className="py-1.5 px-3 text-amber-300">C01</td>
                        <td className="py-1.5 px-3 text-rose-300 font-semibold">Database (Stale Conflict ✗)</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                <div className="p-3.5 rounded-xl bg-amber-950/30 border border-amber-500/30 space-y-1.5">
                  <div className="flex items-center gap-2 text-amber-300 font-medium text-xs font-mono">
                    <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                    <span>Data Inconsistency Warning!</span>
                  </div>
                  <DualText
                    as="p"
                    className="text-[11px] text-zinc-300 font-sans"
                    en="If some rows update and another fails, C01 now has two conflicting names across the database."
                    bn="কিছু সারি আপডেট হয়ে কোনো সারি বাদ পড়লে একই C01 কোর্সের দুটি ভিন্ন নাম দেখাবে!"
                  />
                  <DualText
                    as="p"
                    className="text-[11px] text-emerald-300 font-sans font-medium"
                    en="✓ Fix: Store course name once in Courses; update 1 row."
                    bn="✓ সমাধান: Courses টেবিলে মাত্র ১টি সারি আপডেট করলেই হবে।"
                  />
                </div>
              </div>
            )}
          </div>
        )}

        {activeAnomaly === 'deletion' && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-mono font-medium text-rose-300">Deletion Anomaly</span>
              <span className="text-[11px] font-mono text-zinc-400">Scenario: Rahim (101) Drops Networking</span>
            </div>
            <DualText
              as="p"
              className="text-xs text-zinc-300 font-sans leading-relaxed"
              en={<>Rahim (101) is the only student in <code className="text-cyan-300">C02: Networking</code> and drops the course.</>}
              bn={<>রহিম (১০১) <code className="text-cyan-300">C02: Networking</code> কোর্সের একমাত্র শিক্ষার্থী এবং সে কোর্সটি ড্রপ করেছে।</>}
            />
            <pre className={`p-3 bg-[#0a0d14] border border-white/[0.06] rounded-lg font-mono text-emerald-400 overflow-x-auto ${isModal ? 'text-sm' : 'text-xs'}`}>
              {`DELETE FROM Student_Course\nWHERE Student_ID = 101 AND Course_ID = 'C02';`}
            </pre>
            <button
              type="button"
              onClick={() => setAnomalySimulated(true)}
              className="px-3.5 py-1.5 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 border border-rose-500/40 text-rose-200 font-mono text-xs font-medium cursor-pointer transition-colors"
            >
              {language === 'bn' ? 'ডিলিট সিমুলেট করুন' : 'Simulate Row Deletion'}
            </button>
            {anomalySimulated && (
              <div className="space-y-3">
                <div className="overflow-x-auto rounded-lg border border-rose-500/30 bg-[#0a0d14]">
                  <table className="w-full text-[11px] font-mono text-left">
                    <thead className="bg-[#0d1117] text-zinc-400 border-b border-white/[0.06]">
                      <tr>
                        <th className="py-1.5 px-3">Student_ID</th>
                        <th className="py-1.5 px-3">Student_Name</th>
                        <th className="py-1.5 px-3">Course_ID</th>
                        <th className="py-1.5 px-3">Course_Name</th>
                        <th className="py-1.5 px-3">Instructor</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="bg-rose-500/15 text-rose-300 line-through">
                        <td className="py-1.5 px-3">101</td>
                        <td className="py-1.5 px-3 font-sans">Rahim</td>
                        <td className="py-1.5 px-3">C02</td>
                        <td className="py-1.5 px-3">Networking</td>
                        <td className="py-1.5 px-3">Mr. Karim</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                <div className="p-3.5 rounded-xl bg-rose-950/30 border border-rose-500/30 space-y-1.5">
                  <div className="flex items-center gap-2 text-rose-300 font-medium text-xs font-mono">
                    <Trash2 className="w-4 h-4 text-rose-400 shrink-0" />
                    <span>Catastrophic Data Loss: Networking Course Wiped Out!</span>
                  </div>
                  <DualText
                    as="p"
                    className="text-[11px] text-zinc-300 font-sans"
                    en="Deleting Rahim's row accidentally erased 'Networking' and instructor 'Mr. Karim' from the entire university!"
                    bn="রহিমের সারি ডিলিট করার সাথে সাথে 'Networking' কোর্স এবং শিক্ষক 'Mr. Karim'-এর তথ্যও মুছে গেছে!"
                  />
                  <DualText
                    as="p"
                    className="text-[11px] text-emerald-300 font-sans font-medium"
                    en="✓ Fix: Keep course facts in a dedicated Courses table."
                    bn="✓ সমাধান: কোর্সের তথ্য আলাদা Courses টেবিলে সংরক্ষণ করুন।"
                  />
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );

  return (
    <section className="bg-[#0d1117] border border-white/[0.08] rounded-2xl p-6 space-y-5">
      <div className="flex items-center justify-between gap-3 border-b border-white/[0.08] pb-4">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-white/[0.04] text-zinc-300 border border-white/[0.08]">
            <AlertOctagon className="w-4 h-4 stroke-[1.5]" />
          </div>
          <div>
            <span className="text-[11px] font-mono text-zinc-400">
              {language === 'bn' ? 'পার্ট ২ • ডেটাবেস অ্যানোমালি' : 'Part 2 of 8'}
            </span>
            <h2 className="text-lg font-semibold text-zinc-100 mt-0.5">
              <DualText as="span" en="The 3 Database Anomalies" bn="২. তিনটি প্রধান ডেটাবেস অ্যানোমালি" />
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
        en={<>An <strong className="text-zinc-200 font-medium">anomaly</strong> is a side-effect during insertion, update, or deletion in unnormalized tables. Select an anomaly below to simulate its failure:</>}
        bn={<><strong className="text-zinc-200 font-medium">অ্যানোমালি</strong> হলো অপরিকল্পিত টেবিলে ডেটা ইনসার্ট, আপডেট বা ডিলিট করার সময় সৃষ্ট ত্রুটি। নিচে ক্লিক করে প্রতিটি ত্রুটি সিমুলেট করুন:</>}
      />

      {renderSimulator(false)}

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
                  {language === 'bn' ? 'পার্ট ২ • ডেটাবেস অ্যানোমালি' : 'Part 2 of 8'}
                </span>
                <h3 className="text-base font-semibold text-zinc-100 mt-0.5">
                  <DualText as="span" en="The 3 Database Anomalies" bn="২. তিনটি প্রধান ডেটাবেস অ্যানোমালি" />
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

            {renderSimulator(true)}
          </div>
        </div>
      )}
    </section>
  );
}
