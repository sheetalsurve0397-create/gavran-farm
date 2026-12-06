import { afterEach, describe, expect, it } from "vitest";
import { getLang, LANGS, setLang, startDomTranslation } from "./i18n";

afterEach(() => { document.body.replaceChildren(); localStorage.clear(); });

describe("language and live data", () => {
  it("supports only Marathi and English and resets a saved Hindi choice to Marathi", () => {
    expect(LANGS.map(l => l.id)).toEqual(["mr", "en"]);
    localStorage.setItem("gavranfarm:lang", "hi");
    expect(getLang()).toBe("mr");
  });
  it("keeps live numeric updates even if another node already displayed that value", async () => {
    document.body.innerHTML = '<span>2</span><span id="count">0</span>';
    const stop = startDomTranslation();
    try {
      const node = document.getElementById("count")?.firstChild;
      if (!node) throw new Error("Missing count node");
      node.nodeValue = "2";
      await new Promise(resolve => setTimeout(resolve, 0));
      expect(node.nodeValue).toBe("2");
      setLang("en");
      setLang("mr");
      expect(node.nodeValue).toBe("2");
    } finally { stop(); }
  });
  it("preserves user-entered names and numbers through language changes", () => {
    document.body.innerHTML = '<input value="गौरी 9185266472"><span data-no-translate>गौरी</span>';
    const stop = startDomTranslation();
    try {
      setLang("en");
      expect(document.querySelector("input")?.value).toBe("गौरी 9185266472");
      expect(document.querySelector("span")?.textContent).toBe("गौरी");
    } finally { stop(); }
  });
});