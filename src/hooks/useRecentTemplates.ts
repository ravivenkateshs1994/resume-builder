"use client";

import { useCallback, useEffect, useState } from "react";
import type { TemplateId } from "@/types/resume";

const KEY = "crp-recent-templates-v1";
const MAX = 6;

function read(): TemplateId[] {
  try {
    const raw = window.localStorage.getItem(KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? (parsed.filter((v) => typeof v === "string") as TemplateId[]).slice(0, MAX) : [];
  } catch {
    return [];
  }
}

function write(ids: TemplateId[]) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(ids));
  } catch {
    // storage unavailable: the strip just won't persist
  }
}

/**
 * Most-recently-viewed template ids (newest first, unique, capped). Loaded after mount so
 * server and client markup match, and stored on this device only.
 */
export function useRecentTemplates() {
  const [recent, setRecent] = useState<TemplateId[]>([]);

  useEffect(() => {
    setRecent(read());
  }, []);

  const record = useCallback((id: TemplateId) => {
    setRecent((current) => {
      if (current[0] === id) return current;
      const next = [id, ...current.filter((existing) => existing !== id)].slice(0, MAX);
      write(next);
      return next;
    });
  }, []);

  const clear = useCallback(() => {
    setRecent([]);
    write([]);
  }, []);

  return { recent, record, clear };
}
