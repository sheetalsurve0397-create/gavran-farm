import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  PRO_STORAGE_KEY,
  checkAndApplyProUnlock,
  clearProStatusForTests,
  getProStatusSnapshot,
  hydrateProStatus,
  readStoredProStatus,
  resolveUnlockParam,
} from "./pro";

describe("PRO URL unlock", () => {
  beforeEach(() => {
    clearProStatusForTests();
    window.history.replaceState({}, "GavRan Farm", "/");
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("matches exact monthly and annual unlock codes", () => {
    expect(resolveUnlockParam("?unlock=GAVRAN_PRO_M99")).toBe("monthly");
    expect(resolveUnlockParam("?unlock=GAVRAN_PRO_Y799")).toBe("annual");
    expect(resolveUnlockParam("?foo=bar&unlock=GAVRAN_PRO_M99")).toBe("monthly");
    expect(resolveUnlockParam("?unlock=INVALID")).toBeNull();
    expect(resolveUnlockParam("?unlock=")).toBeNull();
    expect(resolveUnlockParam("")).toBeNull();
  });

  it("unlocks monthly PRO, persists to localStorage, and cleans URL", () => {
    window.history.replaceState({}, "GavRan Farm", "/plans?unlock=GAVRAN_PRO_M99");
    const result = checkAndApplyProUnlock();

    expect(result?.isPro).toBe(true);
    expect(result?.planType).toBe("monthly");
    expect(result?.unlockedAt).toBeTruthy();
    expect(window.location.search).toBe("");
    expect(window.location.pathname).toBe("/plans");

    const raw = window.localStorage.getItem(PRO_STORAGE_KEY);
    expect(raw).toBeTruthy();
    expect(JSON.parse(raw!)).toMatchObject({
      isPro: true,
      planType: "monthly",
    });
    expect(getProStatusSnapshot()).toMatchObject({
      isPro: true,
      planType: "monthly",
    });
  });

  it("unlocks annual PRO, persists to localStorage, and cleans URL", () => {
    window.history.replaceState({}, "GavRan Farm", "/?unlock=GAVRAN_PRO_Y799");
    const result = checkAndApplyProUnlock();

    expect(result?.isPro).toBe(true);
    expect(result?.planType).toBe("annual");
    expect(window.location.search).toBe("");
    expect(window.location.pathname).toBe("/");

    expect(readStoredProStatus()).toMatchObject({
      isPro: true,
      planType: "annual",
    });
  });

  it("does not unlock or touch localStorage when param is absent or invalid", () => {
    window.history.replaceState({}, "GavRan Farm", "/?unlock=WRONG_CODE");
    expect(checkAndApplyProUnlock()).toBeNull();
    expect(window.localStorage.getItem(PRO_STORAGE_KEY)).toBeNull();
    expect(window.location.search).toBe("?unlock=WRONG_CODE");
    expect(hydrateProStatus()).toEqual({
      isPro: false,
      planType: null,
      unlockedAt: null,
    });
  });

  it("hydrates previously stored PRO status after reload", () => {
    window.localStorage.setItem(
      PRO_STORAGE_KEY,
      JSON.stringify({
        isPro: true,
        planType: "annual",
        unlockedAt: "2026-12-21T00:00:00.000Z",
      }),
    );

    const hydrated = hydrateProStatus();
    expect(hydrated).toEqual({
      isPro: true,
      planType: "annual",
      unlockedAt: "2026-12-21T00:00:00.000Z",
    });
  });
});
