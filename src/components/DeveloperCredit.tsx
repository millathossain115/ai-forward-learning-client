'use client';

import React, { useEffect, useState } from 'react';
import { ExternalLink } from 'lucide-react';

const PRIMARY_URL = 'https://www.millathossain.me/';
const FALLBACK_URL = 'https://millathossain.vercel.app/';
const REACHABILITY_TIMEOUT_MS = 2500;

let resolvedUrlPromise: Promise<string> | null = null;

/**
 * Probes the primary portfolio URL once per session and falls back to the
 * Vercel mirror if the primary host is unreachable or times out.
 */
function resolveReachableUrl(): Promise<string> {
  if (resolvedUrlPromise) return resolvedUrlPromise;

  resolvedUrlPromise = (async () => {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), REACHABILITY_TIMEOUT_MS);

    try {
      await fetch(PRIMARY_URL, {
        method: 'HEAD',
        mode: 'no-cors',
        cache: 'no-store',
        signal: controller.signal,
      });
      return PRIMARY_URL;
    } catch {
      return FALLBACK_URL;
    } finally {
      window.clearTimeout(timer);
    }
  })();

  return resolvedUrlPromise;
}

export default function DeveloperCredit() {
  const [href, setHref] = useState<string>(PRIMARY_URL);

  useEffect(() => {
    let active = true;
    resolveReachableUrl().then((url) => {
      if (active) setHref(url);
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="flex items-center gap-1.5 text-[11px] font-mono text-[#686c7d]">
      <span>Developed by</span>
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1 text-[#9ca0b0] hover:text-amber-400 transition-colors"
        title={href}
      >
        <span>Millat Hossain</span>
        <ExternalLink className="w-3 h-3 shrink-0" strokeWidth={1.5} />
      </a>
    </div>
  );
}
