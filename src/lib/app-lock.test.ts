import { beforeEach, describe, expect, it } from "vitest";
import {
  enablePinLock,
  getAppLockState,
  getRemainingLockoutSeconds,
  isProtectedPath,
  isValidPinFormat,
  lockAppNow,
  MAX_FAILED_ATTEMPTS,
  resetAppLock,
  updateAutoLockMode,
  verifyPin,
  changePinLock,
  disablePinLockWithPin,
} from "./app-lock";

describe("app-lock", () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.sessionStorage.clear();
    resetAppLock();
  });

  it("validates 4 and 6 digit PIN formats", () => {
    expect(isValidPinFormat("1234")).toBe(true);
    expect(isValidPinFormat("123456")).toBe(true);
    expect(isValidPinFormat("123")).toBe(false);
    expect(isValidPinFormat("12345")).toBe(false);
    expect(isValidPinFormat("12a4")).toBe(false);
  });

  it("protects farm routes and leaves public marketing routes accessible", () => {
    expect(isProtectedPath("/app")).toBe(true);
    expect(isProtectedPath("/entry")).toBe(true);
    expect(isProtectedPath("/more")).toBe(true);
    expect(isProtectedPath("/accounts")).toBe(true);
    expect(isProtectedPath("/")).toBe(false);
    expect(isProtectedPath("/plans")).toBe(false);
    expect(isProtectedPath("/privacy")).toBe(false);
    expect(isProtectedPath("/about")).toBe(false);
  });

  it("stores salted hash (never plaintext PIN) and locks/unlocks properly", async () => {
    expect(await enablePinLock("2580", "5m")).toBe(true);
    const raw = window.localStorage.getItem("gavranfarm:app-lock:v1") ?? "";
    expect(raw).not.toContain("2580");

    expect(getAppLockState().config.enabled).toBe(true);
    expect(getAppLockState().locked).toBe(false);

    lockAppNow();
    expect(getAppLockState().locked).toBe(true);

    expect(await verifyPin("0000")).toBe("wrong");
    expect(getAppLockState().locked).toBe(true);

    expect(await verifyPin("2580")).toBe("ok");
    expect(getAppLockState().locked).toBe(false);
  });

  it("enforces cooldown after repeated wrong attempts", async () => {
    await enablePinLock("1947", "1m");
    lockAppNow();
    const start = 1_000_000;
    for (let i = 0; i < MAX_FAILED_ATTEMPTS - 1; i += 1) {
      expect(await verifyPin("1111", start)).toBe("wrong");
    }
    expect(await verifyPin("1111", start)).toBe("locked-out");
    expect(getRemainingLockoutSeconds(getAppLockState().config, start)).toBe(30);
    expect(await verifyPin("1947", start + 5_000)).toBe("locked-out");
    expect(await verifyPin("1947", start + 31_000)).toBe("ok");
  });

  it("changes and disables PIN only after verifying the current PIN", async () => {
    await enablePinLock("1234");
    expect(getAppLockState().config.autoLock).toBe("manual");
    updateAutoLockMode("15m");
    expect(getAppLockState().config.autoLock).toBe("15m");

    expect(await changePinLock("9999", "5678")).toBe("wrong-pin");
    expect(await changePinLock("1234", "5678")).toBe("ok");

    lockAppNow();
    expect(await verifyPin("1234")).toBe("wrong");
    expect(await disablePinLockWithPin("1234")).toBe("wrong");
    expect(await disablePinLockWithPin("5678")).toBe("ok");
    expect(getAppLockState().config.enabled).toBe(false);
  });
});
