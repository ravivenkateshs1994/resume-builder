import { describe, expect, it } from "vitest";
import { Document, Packer } from "docx";
import JSZip from "jszip";
import { buildDocxChildren } from "@/lib/docxLayouts";
import type { ResumeData, TemplateId } from "@/types/resume";

// 1x1 transparent PNG
const PNG =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==";

function resume(badgeUrl?: string): ResumeData {
  return {
    personalInfo: { fullName: "Test Person", email: "t@example.com", phone: "", location: "", linkedin: "", website: "", headline: "Engineer" },
    summary: "Summary",
    workExperience: [],
    education: [],
    skills: ["A"],
    certifications: [{ id: "c1", name: "Cert One", issuer: "Issuer", date: "2024", badgeUrl }],
  } as unknown as ResumeData;
}

describe("certification badges in exports", () => {
  it.each(["modern", "slate", "classic"] as TemplateId[])("embeds the badge image in DOCX (%s)", async (templateId) => {
    const withBadge = await Packer.toBuffer(new Document({ sections: [{ children: buildDocxChildren(resume(PNG), templateId) }] }));
    const without = await Packer.toBuffer(new Document({ sections: [{ children: buildDocxChildren(resume(), templateId) }] }));
    const mediaCount = async (buffer: Uint8Array) =>
      Object.keys((await JSZip.loadAsync(buffer)).files).filter((name) => name.startsWith("word/media/")).length;
    expect(await mediaCount(withBadge)).toBeGreaterThan(await mediaCount(without));
  });
});
