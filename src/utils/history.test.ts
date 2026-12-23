import { afterEach, describe, expect, it, vi } from "vitest";
import { calculateEstimate } from "./estimator";
import {
  buildCalculatorUrl,
  clearEstimateHistory,
  deleteEstimateFromHistory,
  loadEstimateHistory,
  saveEstimateToHistory,
} from "./history";

function createStorageMock() {
  const store = new Map<string, string>();
  return {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => {
      store.set(key, value);
    },
    removeItem: (key: string) => {
      store.delete(key);
    },
  };
}

describe("history and URL helpers", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("builds calculator prefill URLs cleanly", () => {
    const url = buildCalculatorUrl({
      area: 1800,
      type: "Villa / Duplex",
      quality: "Premium",
      floors: 2,
      includeContingency: true,
    });

    expect(url).toContain("/calculator?");
    expect(url).toContain("area=1800");
    expect(url).toContain("type=Villa+%2F+Duplex");
    expect(url).toContain("quality=Premium");
    expect(url).toContain("floors=2");
    expect(url).toContain("contingency=1");
  });

  it("saves, loads, deletes, and clears estimates safely", () => {
    vi.stubGlobal("window", { localStorage: createStorageMock() });

    const sample = calculateEstimate({
      area: 1200,
      type: "Residential",
      quality: "Standard",
      locationTier: "Tier 2 (City)",
      floors: 1,
      includeContingency: false,
    });

    const afterSave = saveEstimateToHistory(sample);
    expect(afterSave).toHaveLength(1);
    expect(loadEstimateHistory()).toHaveLength(1);

    const afterDelete = deleteEstimateFromHistory(afterSave[0].id);
    expect(afterDelete).toHaveLength(0);

    saveEstimateToHistory(sample, "Custom Project");
    expect(loadEstimateHistory()[0].label).toBe("Custom Project");

    clearEstimateHistory();
    expect(loadEstimateHistory()).toHaveLength(0);
  });

  it("recovers gracefully from malformed JSON in storage", () => {
    const storage = createStorageMock();
    storage.setItem("buildwise_estimate_history_v1", "{bad-json");
    vi.stubGlobal("window", { localStorage: storage });

    expect(loadEstimateHistory()).toEqual([]);
  });

  it("drops partially corrupted saved entries missing required result fields", () => {
    const storage = createStorageMock();
    storage.setItem(
      "buildwise_estimate_history_v1",
      JSON.stringify([
        {
          id: "corrupt-1",
          label: "Broken Entry",
          createdAt: "2026-01-01T00:00:00.000Z",
          result: { totalCost: 500000 },
        },
      ])
    );
    vi.stubGlobal("window", { localStorage: storage });

    expect(loadEstimateHistory()).toEqual([]);
  });
});
