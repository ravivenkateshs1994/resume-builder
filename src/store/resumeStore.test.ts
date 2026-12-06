import { beforeEach, describe, expect, it, vi } from "vitest";

function installFakeWindow() {
  const data = new Map<string, string>();
  const localStorage = {
    getItem: (k: string) => (data.has(k) ? (data.get(k) as string) : null),
    setItem: (k: string, v: string) => void data.set(k, v),
    removeItem: (k: string) => void data.delete(k),
  };
  (globalThis as unknown as { window: unknown }).window = { localStorage };
  return data;
}

describe("resume draft autosave", () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it("writes only the draft fields to localStorage on every edit", async () => {
    const data = installFakeWindow();
    const { useResumeStore, DRAFT_STORAGE_KEY } = await import("./resumeStore");

    useResumeStore.getState().setPersonalInfo({
      ...useResumeStore.getState().resumeData.personalInfo,
      fullName: "Jane Smith",
    });

    const saved = JSON.parse(data.get(DRAFT_STORAGE_KEY) as string);
    expect(saved.state.resumeData.personalInfo.fullName).toBe("Jane Smith");
    expect(saved.state).not.toHaveProperty("isGenerating");
    expect(saved.state).not.toHaveProperty("resumeHistory");
    expect(saved.state).not.toHaveProperty("uploadedResume");
  });

  it("restores the saved draft only after an explicit rehydrate", async () => {
    const data = installFakeWindow();
    const first = await import("./resumeStore");
    first.useResumeStore.getState().setSkills(["Figma", "SQL"]);
    first.useResumeStore.getState().goToStep("skills");
    const stored = data.get(first.DRAFT_STORAGE_KEY) as string;

    vi.resetModules();
    const data2 = installFakeWindow();
    data2.set(first.DRAFT_STORAGE_KEY, stored);
    const second = await import("./resumeStore");

    // Server and first client render must see the empty default.
    expect(second.useResumeStore.getState().resumeData.skills).toEqual([]);

    await second.useResumeStore.persist.rehydrate();
    expect(second.useResumeStore.getState().resumeData.skills).toEqual(["Figma", "SQL"]);
    expect(second.useResumeStore.getState().currentStep).toBe("skills");
  });

  it("survives storage that throws (quota or private mode)", async () => {
    (globalThis as unknown as { window: unknown }).window = {
      localStorage: {
        getItem: () => {
          throw new Error("denied");
        },
        setItem: () => {
          throw new Error("quota");
        },
        removeItem: () => {
          throw new Error("denied");
        },
      },
    };
    const { useResumeStore } = await import("./resumeStore");
    expect(() => useResumeStore.getState().setSkills(["A"])).not.toThrow();
    expect(useResumeStore.getState().resumeData.skills).toEqual(["A"]);
  });

  it("only treats a draft as worth restoring when something was entered", async () => {
    installFakeWindow();
    const { draftHasContent, useResumeStore } = await import("./resumeStore");
    const empty = useResumeStore.getState().resumeData;
    expect(draftHasContent(empty)).toBe(false);
    expect(draftHasContent({ ...empty, skills: ["x"] })).toBe(true);
    expect(draftHasContent({ ...empty, personalInfo: { ...empty.personalInfo, fullName: "  " } })).toBe(false);
  });
});
