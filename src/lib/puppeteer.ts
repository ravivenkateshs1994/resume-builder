import fs from "fs";
import path from "path";

const PROJECT_PUPPETEER_CACHE_DIR = path.join(process.cwd(), ".cache", "puppeteer");

const WINDOWS_CANDIDATES = [
  process.env.CHROME_PATH,
  process.env.CHROMIUM_PATH,
  process.env.EDGE_PATH,
  process.env.PUPPETEER_EXECUTABLE_PATH,
  process.env.PROGRAMFILES ? path.join(process.env.PROGRAMFILES, "Google", "Chrome", "Application", "chrome.exe") : "",
  process.env.PROGRAMFILES ? path.join(process.env.PROGRAMFILES, "Microsoft", "Edge", "Application", "msedge.exe") : "",
  process.env[`PROGRAMFILES(X86)` as keyof NodeJS.ProcessEnv]
    ? path.join(process.env[`PROGRAMFILES(X86)` as keyof NodeJS.ProcessEnv] as string, "Google", "Chrome", "Application", "chrome.exe")
    : "",
  process.env[`PROGRAMFILES(X86)` as keyof NodeJS.ProcessEnv]
    ? path.join(process.env[`PROGRAMFILES(X86)` as keyof NodeJS.ProcessEnv] as string, "Microsoft", "Edge", "Application", "msedge.exe")
    : "",
  process.env.LOCALAPPDATA ? path.join(process.env.LOCALAPPDATA, "Google", "Chrome", "Application", "chrome.exe") : "",
  process.env.LOCALAPPDATA ? path.join(process.env.LOCALAPPDATA, "Microsoft", "Edge", "Application", "msedge.exe") : "",
].filter(Boolean) as string[];

const LINUX_CANDIDATES = [
  process.env.CHROME_PATH,
  process.env.CHROMIUM_PATH,
  process.env.PUPPETEER_EXECUTABLE_PATH,
  "/usr/bin/google-chrome-stable",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium-browser",
  "/usr/bin/chromium",
  "/snap/bin/chromium",
].filter(Boolean) as string[];

function findLocalExecutablePath(): string | null {
  const candidates = WINDOWS_CANDIDATES;
  for (const candidate of candidates) {
    if (candidate && fs.existsSync(candidate)) return candidate;
  }
  return null;
}

function ensurePuppeteerCacheDir() {
  if (!process.env.PUPPETEER_CACHE_DIR) {
    process.env.PUPPETEER_CACHE_DIR = PROJECT_PUPPETEER_CACHE_DIR;
  }
}

async function resolveManagedExecutablePath(
  getExecutablePath: () => string | Promise<string>
): Promise<string | null> {
  try {
    const managedPath = await getExecutablePath();
    if (managedPath && fs.existsSync(managedPath)) {
      return managedPath;
    }
  } catch {
    // No managed browser available yet.
  }
  return null;
}

async function launchBundledChromium(extraArgs: string[]) {
  const { default: chromium } = await import("@sparticuz/chromium");
  const { default: puppeteerCore } = await import("puppeteer-core");
  // PDF output needs no GPU. Skipping graphics avoids unpacking the swiftshader files on every cold start.
  chromium.setGraphicsMode = false;
  const executablePath = await chromium.executablePath();

  return puppeteerCore.launch({
    executablePath,
    headless: true,
    args: [...new Set([...chromium.args, ...extraArgs])],
  });
}

async function launchPdfBrowserUncached() {
  ensurePuppeteerCacheDir();
  const { default: puppeteer } = await import("puppeteer");

  const launchArgs = [
    "--no-sandbox",
    "--disable-setuid-sandbox",
    "--disable-dev-shm-usage",
    "--disable-gpu",
  ];

  const launchWithPath = (executablePath: string) =>
    puppeteer.launch({ executablePath, headless: true, args: launchArgs });

  // On Windows (local dev), try to use a locally installed browser first
  if (process.platform === "win32") {
    const executablePath = findLocalExecutablePath();
    if (executablePath) {
      return launchWithPath(executablePath);
    }
  }

  // On Linux hosts (Render/containers), prefer an explicit executable path when available.
  if (process.platform === "linux") {
    for (const candidate of LINUX_CANDIDATES) {
      if (candidate && fs.existsSync(candidate)) {
        return launchWithPath(candidate);
      }
    }
  }

  // Linux hosts without a system Chrome (e.g. Render): use the Chromium bundled in @sparticuz/chromium.
  // It needs no apt packages and no Puppeteer download, so it works on a plain Node build.
  if (process.platform === "linux") {
    return launchBundledChromium(launchArgs);
  }

  const managedExecutablePath = await resolveManagedExecutablePath(() => puppeteer.executablePath());
  if (managedExecutablePath) {
    return launchWithPath(managedExecutablePath);
  }

  // Fallback: use Puppeteer's managed browser from cache.
  try {
    return await puppeteer.launch({ headless: true, args: launchArgs });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (message.includes("Could not find Chrome")) {
      throw new Error(
        `Chrome was not found for Puppeteer. Ensure your build runs: npx puppeteer browsers install chrome. Current cache dir: ${process.env.PUPPETEER_CACHE_DIR ?? PROJECT_PUPPETEER_CACHE_DIR}. You can also set CHROME_PATH / CHROMIUM_PATH / PUPPETEER_EXECUTABLE_PATH to a valid browser binary.`
      );
    }
    throw error;
  }
}

// One browser is reused across PDF requests. Launching Chromium is the slowest part of an export,
// so later exports only pay for a new page. The browser closes after a quiet period to free memory.
const IDLE_CLOSE_MS = 10 * 60 * 1000;
let sharedBrowser: Promise<Awaited<ReturnType<typeof launchPdfBrowserUncached>>> | null = null;
let idleTimer: ReturnType<typeof setTimeout> | null = null;

function scheduleIdleClose() {
  if (idleTimer) clearTimeout(idleTimer);
  idleTimer = setTimeout(() => {
    const current = sharedBrowser;
    sharedBrowser = null;
    current?.then((browser) => browser.close()).catch(() => {});
  }, IDLE_CLOSE_MS);
  idleTimer.unref?.();
}

export function getPdfBrowser() {
  if (!sharedBrowser) {
    sharedBrowser = launchPdfBrowserUncached()
      .then((browser) => {
        browser.on("disconnected", () => {
          sharedBrowser = null;
        });
        return browser;
      })
      .catch((error) => {
        sharedBrowser = null;
        throw error;
      });
  }
  scheduleIdleClose();
  return sharedBrowser;
}