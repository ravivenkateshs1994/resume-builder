"use client";

import { useEffect } from "react";
import { useResumeStore } from "@/store/resumeStore";

/**
 * Restores the saved builder draft from localStorage after the first client render.
 * Hydrating after mount keeps server and client markup identical, and it must be
 * rendered before any page content so it runs before page-level effects.
 */
export function DraftHydrator() {
  useEffect(() => {
    void useResumeStore.persist.rehydrate();
  }, []);
  return null;
}
