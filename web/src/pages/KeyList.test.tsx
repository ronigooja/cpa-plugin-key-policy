import { describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import type { KeyPublic } from "../types";
import { KeyCard } from "./KeyList";
import zhCN from "../i18n/locales/zh-CN.json";

vi.mock("../i18n", () => ({ useT: () => (key: string) => key }));

const key: KeyPublic = {
  id: "team/a", name: "Team", key_preview: "cpa_...", models: [],
  enabled: true, rpm: 0, daily_limit_usd: 0, weekly_limit_usd: 0,
  usage: { daily_limit_usd: 0, weekly_limit_usd: 0, daily_usd: 0, weekly_usd: 0 },
};

describe("key card status and actions", () => {
  it.each([true, false])("renders status and edit link when enabled=%s", (enabled) => {
    const html = renderToStaticMarkup(
      <MemoryRouter><KeyCard k={{ ...key, enabled }} onDelete={() => {}} /></MemoryRouter>,
    );
    const doc = new DOMParser().parseFromString(html, "text/html");
    expect(doc.querySelector(".kc-status")?.textContent).toBe(enabled ? "keys.enabled" : "keys.disabled");
    expect(doc.querySelector(".kc-actions a[href='/keys/team%2Fa/edit']")).not.toBeNull();
    expect(doc.querySelector(".kc-revoke")?.getAttribute("style")).toContain("pointer-events:none");
  });

  it("labels disabled keys correctly and does not hide their desktop actions", () => {
    expect(zhCN.keys.disabled).toBe("已禁用");
    const css = readFileSync("src/styles.css", "utf8");
    expect(css).not.toMatch(/\.keycard\.disabled\s+\.kc-actions/);
    expect(css).toMatch(/\.keycard:focus-within\s+\.kc-actions/);
  });
});
