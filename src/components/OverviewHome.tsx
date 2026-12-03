'use client';

import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Binary,
  Bot,
  Compass,
  Database,
  FolderOpen,
  Layers,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { NAV_SECTIONS, NavItem, NavSection, TopicId } from '@/config/navigation';
import FlowLogicLogo from '@/components/FlowLogicLogo';

interface OverviewHomeProps {
  onNavigate?: (id: TopicId, sectionId?: string) => void;
}

interface TrackDefinition {
  key: string;
  title: string;
  subtitle: string;
  phaseLabel: string;
  icon: React.ElementType;
  directoryId?: TopicId;
  accentText: string;
  accentBorder: string;
  accentBadge: string;
  sections: NavSection[];
}

const KNOWN_TRACK_META: Record<
  string,
  Omit<TrackDefinition, 'key' | 'sections'>
> = {
  dsa: {
    title: 'DSA & Algorithms',
    subtitle: 'Foundations, linear structures, trees, graphs, sorting & problem-solving paradigms.',
    phaseLabel: 'Phase 0 • Core CS',
    icon: Binary,
    directoryId: 'dsa-directory',
    accentText: 'text-amber-400',
    accentBorder: 'hover:border-amber-400/40',
    accentBadge: 'bg-amber-500/10 text-amber-300 border-amber-500/25',
  },
  dbms: {
    title: 'Database & DBMS',
    subtitle: 'Data modeling, relational algebra, SQL, normalization, indexing, recovery & DDBMS.',
    phaseLabel: 'Phase 1 • Data Core',
    icon: Database,
    directoryId: 'db-directory',
    accentText: 'text-cyan-400',
    accentBorder: 'hover:border-cyan-400/40',
    accentBadge: 'bg-cyan-500/10 text-cyan-300 border-cyan-500/25',
  },
  ai: {
    title: 'Forward AI Engineering',
    subtitle: 'LLM APIs & streaming, RAG retrieval, MCP, agentic DAGs & evaluation pipelines.',
    phaseLabel: 'Phase 1 • AI Core',
    icon: Bot,
    accentText: 'text-emerald-400',
    accentBorder: 'hover:border-emerald-400/40',
    accentBadge: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/25',
  },
};

function resolveTrackKey(phase: string): string {
  if (phase.startsWith('Phase 0')) return 'dsa';
  if (phase === 'Phase 1 • Data Core') return 'dbms';
  if (phase === 'Phase 1 • AI Core') return 'ai';
  return phase.toLowerCase().replace(/[^a-z0-9]+/g, '-');
}

function buildTracksFromNav(sections: NavSection[]): TrackDefinition[] {
  const trackMap = new Map<string, TrackDefinition>();

  for (const section of sections) {
    if (section.phase === 'Platform Home') continue;

    const key = resolveTrackKey(section.phase);
    let track = trackMap.get(key);

    if (!track) {
      const preset = KNOWN_TRACK_META[key];
      track = preset
        ? { key, ...preset, sections: [] }
        : {
            key,
            title: section.phase,
            subtitle: `Curriculum modules under ${section.phase}.`,
            phaseLabel: section.phase,
            icon: Layers,
            accentText: 'text-indigo-400',
            accentBorder: 'hover:border-indigo-400/40',
            accentBadge: 'bg-indigo-500/10 text-indigo-300 border-indigo-500/25',
            sections: [],
          };
      trackMap.set(key, track);
    }

    track.sections.push(section);
  }

  return Array.from(trackMap.values());
}

function getTrackStats(track: TrackDefinition) {
  let ready = 0;
  let upcoming = 0;
  let firstReadyId: TopicId | undefined;
  let firstAnyId: TopicId | undefined;

  for (const sec of track.sections) {
    for (const item of sec.items) {
      if (!firstAnyId) firstAnyId = item.id;
      if (item.status === 'ready') {
        ready += 1;
        if (!firstReadyId) firstReadyId = item.id;
      } else {
        upcoming += 1;
      }
    }
  }

  return {
    ready,
    upcoming,
    total: ready + upcoming,
    startTopicId: firstReadyId ?? firstAnyId,
  };
}

function matchesQuery(item: NavItem, query: string): boolean {
  const q = query.toLowerCase();
  return (
    item.label.toLowerCase().includes(q) ||
    (item.tag?.toLowerCase().includes(q) ?? false) ||
    (item.subItems?.some(
      (sub) =>
        sub.label.toLowerCase().includes(q) ||
        (sub.tag?.toLowerCase().includes(q) ?? false)
    ) ??
      false)
  );
}

export default function OverviewHome({ onNavigate }: OverviewHomeProps) {
  const [query, setQuery] = useState('');

  const allTracks = useMemo(() => buildTracksFromNav(NAV_SECTIONS), []);

  const totals = useMemo(() => {
    return allTracks.reduce(
      (acc, track) => {
        const stats = getTrackStats(track);
        acc.ready += stats.ready;
        acc.upcoming += stats.upcoming;
        return acc;
      },
      { ready: 0, upcoming: 0 }
    );
  }, [allTracks]);

  const filteredTracks = useMemo(() => {
    const trimmed = query.trim();
    if (!trimmed) return allTracks;

    return allTracks
      .map((track) => ({
        ...track,
        sections: track.sections
          .map((sec) => ({
            ...sec,
            items: sec.items.filter((item) => matchesQuery(item, trimmed)),
          }))
          .filter((sec) => sec.items.length > 0),
      }))
      .filter((track) => track.sections.length > 0);
  }, [allTracks, query]);

  const navigateTo = (id: TopicId) => {
    onNavigate?.(id);
  };

  return (
    <div className="space-y-8">
      {/* Hero Header */}
      <section className="p-6 rounded-2xl bg-[#15171e] border border-white/[0.08] flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        <div className="flex items-start gap-4">
          <FlowLogicLogo size="md" />
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 text-[11px] font-mono text-amber-400">
              <Compass className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span>Unified Learning Workbench</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-semibold text-[#f4f4f7] tracking-tight">
              Forward Learning Tracks
            </h1>
            <p className="text-xs sm:text-sm text-[#9ca0b0] max-w-2xl leading-relaxed">
              Choose a track to begin, or jump directly to any module below. New topics and tracks
              added to the curriculum appear here automatically.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 font-mono text-xs shrink-0">
          <div className="px-3.5 py-2 rounded-xl bg-[#101116] border border-white/[0.08] flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            <span className="text-[#f4f4f7] font-medium">{totals.ready}</span>
            <span className="text-[#686c7d]">Ready</span>
          </div>
          <div className="px-3.5 py-2 rounded-xl bg-[#101116] border border-white/[0.08] flex items-center gap-2">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" strokeWidth={1.5} />
            <span className="text-[#f4f4f7] font-medium">{totals.upcoming}</span>
            <span className="text-[#686c7d]">Upcoming</span>
          </div>
          <div className="px-3.5 py-2 rounded-xl bg-[#101116] border border-white/[0.08] flex items-center gap-2">
            <span className="text-[#f4f4f7] font-medium">{allTracks.length}</span>
            <span className="text-[#686c7d]">Tracks</span>
          </div>
        </div>
      </section>

      {/* Track Picker Cards */}
      <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {allTracks.map((track) => {
          const Icon = track.icon;
          const stats = getTrackStats(track);
          const hasReady = stats.ready > 0;

          return (
            <div
              key={track.key}
              className={`p-5 rounded-2xl bg-[#15171e] border border-white/[0.08] ${track.accentBorder} transition-colors flex flex-col justify-between gap-5`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 text-[11px] font-mono px-2.5 py-1 rounded-md border ${track.accentBadge}`}
                  >
                    <Icon className="w-3.5 h-3.5" strokeWidth={1.5} />
                    {track.phaseLabel}
                  </span>
                  <span className="text-[11px] font-mono text-[#686c7d]">
                    {hasReady ? `${stats.ready}/${stats.total} ready` : `${stats.upcoming} upcoming`}
                  </span>
                </div>

                <div>
                  <h2 className="text-base font-semibold text-[#f4f4f7]">{track.title}</h2>
                  <p className="text-xs text-[#9ca0b0] mt-1 leading-relaxed">{track.subtitle}</p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-white/[0.06]">
                {stats.startTopicId && (
                  <button
                    type="button"
                    onClick={() => navigateTo(stats.startTopicId!)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1c1f29] hover:bg-[#252936] border border-white/[0.12] text-xs font-mono text-[#f4f4f7] transition-colors cursor-pointer"
                  >
                    <span>{hasReady ? 'Start Track' : 'Preview Roadmap'}</span>
                    <ArrowRight className={`w-3.5 h-3.5 ${track.accentText}`} strokeWidth={1.5} />
                  </button>
                )}

                {track.directoryId && (
                  <button
                    type="button"
                    onClick={() => navigateTo(track.directoryId!)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#101116] hover:bg-[#1c1f29] border border-white/[0.08] text-xs font-mono text-[#9ca0b0] hover:text-[#f4f4f7] transition-colors cursor-pointer"
                  >
                    <FolderOpen className="w-3.5 h-3.5" strokeWidth={1.5} />
                    <span>Directory</span>
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </section>

      {/* Filter + Live Auto-Updated Curriculum Index */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-[#f4f4f7] font-mono">
              Live Curriculum Index
            </h2>
            <p className="text-xs text-[#686c7d]">
              Automatically synced with all registered tracks and modules.
            </p>
          </div>

          <div className="relative w-full sm:w-72">
            <Search
              className="w-3.5 h-3.5 text-[#686c7d] absolute left-3 top-1/2 -translate-y-1/2"
              strokeWidth={1.5}
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter topics (e.g. RAG, SQL, Graph)..."
              className="w-full h-9 pl-9 pr-8 rounded-lg bg-[#15171e] border border-white/[0.08] text-xs text-[#f4f4f7] placeholder-[#686c7d] focus:outline-none focus:border-amber-400/50 transition-colors"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#686c7d] hover:text-[#f4f4f7] cursor-pointer"
                aria-label="Clear filter"
              >
                <X className="w-3.5 h-3.5" strokeWidth={1.5} />
              </button>
            )}
          </div>
        </div>

        {filteredTracks.length === 0 ? (
          <div className="p-8 rounded-xl bg-[#15171e] border border-white/[0.08] text-center text-xs font-mono text-[#686c7d]">
            No modules match &ldquo;{query}&rdquo;.
          </div>
        ) : (
          <div className="space-y-6">
            {filteredTracks.map((track) => (
              <div
                key={track.key}
                className="p-5 rounded-2xl bg-[#15171e] border border-white/[0.08] space-y-4"
              >
                <div className="flex items-center justify-between border-b border-white/[0.06] pb-3">
                  <div className="flex items-center gap-2.5">
                    <track.icon className={`w-4 h-4 ${track.accentText}`} strokeWidth={1.5} />
                    <h3 className="text-sm font-semibold text-[#f4f4f7]">{track.title}</h3>
                  </div>
                  <span className="text-[11px] font-mono text-[#686c7d]">{track.phaseLabel}</span>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {track.sections.map((section) => (
                    <div
                      key={section.title}
                      className="p-3.5 rounded-xl bg-[#101116] border border-white/[0.06] space-y-2"
                    >
                      <div className="text-[11px] font-mono text-[#9ca0b0] px-1">
                        {section.title}
                      </div>
                      <div className="space-y-1">
                        {section.items.map((item) => {
                          const ItemIcon = item.icon;
                          const isReady = item.status === 'ready';
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => navigateTo(item.id)}
                              className="w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-left text-xs hover:bg-[#1c1f29] transition-colors group cursor-pointer"
                            >
                              <div className="flex items-center gap-2 min-w-0">
                                <ItemIcon
                                  className="w-3.5 h-3.5 text-[#686c7d] group-hover:text-[#9ca0b0] shrink-0"
                                  strokeWidth={1.5}
                                />
                                <span
                                  className={`truncate ${
                                    isReady
                                      ? 'text-[#d4d6e0] group-hover:text-[#f4f4f7]'
                                      : 'text-[#686c7d]'
                                  }`}
                                >
                                  {item.label}
                                </span>
                              </div>
                              <div className="flex items-center gap-2 shrink-0">
                                {item.tag && (
                                  <span className="text-[10px] font-mono text-[#686c7d]">
                                    {item.tag}
                                  </span>
                                )}
                                <span
                                  className={`w-1.5 h-1.5 rounded-full ${
                                    isReady ? 'bg-emerald-400' : 'bg-[#2a2d3a]'
                                  }`}
                                  title={isReady ? 'Ready' : 'Upcoming'}
                                />
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
