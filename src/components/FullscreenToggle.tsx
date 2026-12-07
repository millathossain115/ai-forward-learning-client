'use client';

import React, { useCallback, useSyncExternalStore } from 'react';
import { Maximize2, Minimize2 } from 'lucide-react';

interface FullscreenToggleProps {
  className?: string;
}

type WebkitDocument = Document & {
  webkitFullscreenElement?: Element | null;
  webkitFullscreenEnabled?: boolean;
  webkitExitFullscreen?: () => Promise<void> | void;
};

type WebkitHTMLElement = HTMLElement & {
  webkitRequestFullscreen?: () => Promise<void> | void;
};

function getFullscreenElement(): Element | null {
  if (typeof document === 'undefined') return null;
  const doc = document as WebkitDocument;
  return document.fullscreenElement ?? doc.webkitFullscreenElement ?? null;
}

function isFullscreenSupported(): boolean {
  if (typeof document === 'undefined') return false;
  const doc = document as WebkitDocument;
  const root = document.documentElement as WebkitHTMLElement;
  return Boolean(
    document.fullscreenEnabled ||
      doc.webkitFullscreenEnabled ||
      root.requestFullscreen ||
      root.webkitRequestFullscreen
  );
}

function subscribeFullscreen(callback: () => void): () => void {
  document.addEventListener('fullscreenchange', callback);
  document.addEventListener('webkitfullscreenchange', callback);
  return () => {
    document.removeEventListener('fullscreenchange', callback);
    document.removeEventListener('webkitfullscreenchange', callback);
  };
}

function emptySubscribe(): () => void {
  return () => {};
}

export default function FullscreenToggle({ className = '' }: FullscreenToggleProps) {
  const isFullscreen = useSyncExternalStore(
    subscribeFullscreen,
    () => Boolean(getFullscreenElement()),
    () => false
  );

  const supported = useSyncExternalStore(
    emptySubscribe,
    isFullscreenSupported,
    () => true
  );

  const handleToggle = useCallback(async () => {
    try {
      if (!getFullscreenElement()) {
        const root = document.documentElement as WebkitHTMLElement;
        if (root.requestFullscreen) {
          await root.requestFullscreen();
        } else if (root.webkitRequestFullscreen) {
          await root.webkitRequestFullscreen();
        }
      } else {
        const doc = document as WebkitDocument;
        if (document.exitFullscreen) {
          await document.exitFullscreen();
        } else if (doc.webkitExitFullscreen) {
          await doc.webkitExitFullscreen();
        }
      }
    } catch {
      // Ignore errors if fullscreen is blocked by browser policy or user gesture rules
    }
  }, []);

  if (!supported) {
    return null;
  }

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-pressed={isFullscreen}
      aria-label={isFullscreen ? 'Exit full screen' : 'Go full screen'}
      title={isFullscreen ? 'Exit full screen (Esc)' : 'Go full screen'}
      className={`inline-flex items-center justify-center p-1.5 rounded-lg border leading-none transition-colors cursor-pointer ${
        isFullscreen
          ? 'bg-[#f4f4f7] text-[#090a0d] border-[#f4f4f7]'
          : 'bg-[#15171e] border-white/[0.08] text-[#9ca0b0] hover:text-[#f4f4f7] hover:bg-white/[0.04]'
      } ${className}`}
    >
      {isFullscreen ? (
        <Minimize2 className="w-3.5 h-3.5 shrink-0" strokeWidth={1.5} aria-hidden="true" />
      ) : (
        <Maximize2 className="w-3.5 h-3.5 shrink-0" strokeWidth={1.5} aria-hidden="true" />
      )}
    </button>
  );
}
