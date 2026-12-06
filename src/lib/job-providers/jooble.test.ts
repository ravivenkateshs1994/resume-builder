import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { canUseJooble, fetchJoobleJobListings } from "./jooble";

const sampleResponse = {
  totalCount: 3,
  jobs: [
    {
      id: 1234567890123456789,
      title: "Software Engineering <b>Intern</b>",
      location: "Bengaluru",
      snippet: "Build features with <b>React</b> and TypeScript. &amp; learn Docker.",
      salary: "₹30,000 - ₹40,000 per month",
      source: "example.com",
      type: "Internship",
      link: "https://jooble.org/desc/1234567890123456789?ckey=abc",
      company: "Acme Labs",
      updated: "2026-12-01T10:00:00.0000000",
    },
    {
      id: 2,
      title: "Senior Backend Engineer",
      location: "Remote",
      snippet: "Lead our Node.js platform team.",
      salary: "",
      source: "example.com",
      type: "Full-time",
      link: "",
      company: "NoLink Inc",
      updated: "2026-12-02T10:00:00.0000000",
    },
    {
      id: 3,
      title: "Sales Manager",
      location: "Kyiv",
      snippet: "Grow our sales team.",
      salary: "17,600 UAH",
      source: "jooble",
      type: "Full-time",
      link: "https://ua.jooble.org/jdp/-998877?ckey=x",
      company: "ABC Corp",
      updated: "2023-09-15T12:55:35.3870000",
    },
  ],
};

describe("jooble provider", () => {
  const originalKey = process.env.JOOBLE_API_KEY;

  beforeEach(() => {
    process.env.JOOBLE_API_KEY = "test-key";
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    if (originalKey === undefined) delete process.env.JOOBLE_API_KEY;
    else process.env.JOOBLE_API_KEY = originalKey;
  });

  it("reports availability based on the env key", () => {
    expect(canUseJooble()).toBe(true);
    delete process.env.JOOBLE_API_KEY;
    expect(canUseJooble()).toBe(false);
  });

  it("returns nothing without a key and never calls the network", async () => {
    delete process.env.JOOBLE_API_KEY;
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    await expect(fetchJoobleJobListings({ query: "react" })).resolves.toEqual([]);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("posts the search and maps listings, skipping incomplete ones", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify(sampleResponse), { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);

    const jobs = await fetchJoobleJobListings({ query: "react intern unit-test", location: "Bengaluru", careerStage: "FRESHER", limit: 20 });

    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe("https://jooble.org/api/test-key");
    expect(init.method).toBe("POST");
    expect(JSON.parse(String(init.body))).toMatchObject({ keywords: "react intern unit-test", location: "Bengaluru", page: "1" });

    expect(jobs).toHaveLength(2);
    expect(jobs[0]).toMatchObject({
      id: "jooble-1234567890123456789",
      source: "jooble",
      externalId: "1234567890123456789",
      title: "Software Engineering Intern",
      company: "Acme Labs",
      location: "Bengaluru",
      employmentType: "internship",
      experienceLevel: "entry",
      salaryMin: 30000,
      salaryMax: 40000,
      currency: "INR",
      postedAt: "2026-12-01T10:00:00.000Z",
    });
    expect(jobs[1]).toMatchObject({
      id: "jooble--998877",
      externalId: "-998877",
      salaryMin: 17600,
      salaryMax: 17600,
      currency: "UAH",
      postedAt: "2023-09-15T12:55:35.387Z",
    });
    expect(jobs[0].description).toBe("Build features with React and TypeScript. & learn Docker.");
    expect(jobs[0].skills).toEqual(expect.arrayContaining(["React", "TypeScript", "Docker"]));
    expect(jobs[0].bestForStage).toContain("FRESHER");
  });

  it("uses a regional Jooble host only when it is a jooble.org domain", async () => {
    const fetchMock = vi.fn().mockImplementation(() => Promise.resolve(new Response(JSON.stringify({ jobs: [] }), { status: 200 })));
    vi.stubGlobal("fetch", fetchMock);

    process.env.JOOBLE_API_HOST = "in.jooble.org";
    await fetchJoobleJobListings({ query: "host-regional" });
    expect(fetchMock.mock.calls[0][0]).toBe("https://in.jooble.org/api/test-key");

    process.env.JOOBLE_API_HOST = "evil.example.com";
    await fetchJoobleJobListings({ query: "host-evil" });
    expect(fetchMock.mock.calls[1][0]).toBe("https://jooble.org/api/test-key");
    delete process.env.JOOBLE_API_HOST;
  });

  it("parses short salary formats such as $130k", async () => {
    const payload = { jobs: [{ title: "Engineer", company: "Co", snippet: "Build things.", salary: "$130k", link: "https://jooble.org/desc/55?x=1", updated: "2026-11-09T12:13:20.5670000" }] };
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify(payload), { status: 200 })));
    const jobs = await fetchJoobleJobListings({ query: "salary-short" });
    expect(jobs[0]).toMatchObject({ salaryMin: 130000, salaryMax: 130000, currency: "USD" });
  });

  it("returns an empty list on API errors", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("nope", { status: 403 })));
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    await expect(fetchJoobleJobListings({ query: "error-case" })).resolves.toEqual([]);
    expect(errorSpy).toHaveBeenCalledWith("[Jooble] API error 403");
    errorSpy.mockRestore();
  });
});

describe("jooble daily limit", () => {
  it("stops calling the API after a 429 until the quota resets", async () => {
    vi.resetModules();
    process.env.JOOBLE_API_KEY = "test-key";
    const { fetchJoobleJobListings: freshFetch } = await import("./jooble");
    const fetchMock = vi.fn().mockResolvedValue(new Response("limit", { status: 429 }));
    vi.stubGlobal("fetch", fetchMock);
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    await expect(freshFetch({ query: "limit-one" })).resolves.toEqual([]);
    await expect(freshFetch({ query: "limit-two" })).resolves.toEqual([]);
    expect(fetchMock).toHaveBeenCalledTimes(1);

    errorSpy.mockRestore();
    vi.unstubAllGlobals();
    delete process.env.JOOBLE_API_KEY;
  });
});