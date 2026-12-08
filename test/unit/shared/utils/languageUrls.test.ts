import { getLanguageUrls } from "@src/shared/utils/languageUrls";
import { describe, expect, it } from "vitest";

const expected = (prefix: string) => [
  { locale: "nb", url: `${prefix}utkast/nb`, handleInApp: false },
  { locale: "en", url: `${prefix}utkast/en`, handleInApp: false },
  { locale: "nn", url: `${prefix}utkast/nn`, handleInApp: false },
];

describe("getLanguageUrls", () => {
  it("builds the links from MIN_SIDE_URL on ansatt dev", () => {
    expect(getLanguageUrls("https://www.ansatt.dev.nav.no/minside/")).toEqual(
      expected("https://www.ansatt.dev.nav.no/minside/"),
    );
  });

  it("builds the links from MIN_SIDE_URL in prod", () => {
    expect(getLanguageUrls("https://www.nav.no/minside/")).toEqual(expected("https://www.nav.no/minside/"));
  });

  it("builds the links from MIN_SIDE_URL locally", () => {
    expect(getLanguageUrls("http://localhost:4321/minside/")).toEqual(expected("http://localhost:4321/minside/"));
  });

  it("keeps the links on the staging host when STAGING_ORIGIN is set", () => {
    expect(
      getLanguageUrls("https://www.ansatt.dev.nav.no/minside/", "https://min-side-staging.ansatt.dev.nav.no"),
    ).toEqual(expected("https://min-side-staging.ansatt.dev.nav.no/minside/"));
  });

  it("ignores an empty STAGING_ORIGIN", () => {
    expect(getLanguageUrls("https://www.ansatt.dev.nav.no/minside/", "")).toEqual(
      expected("https://www.ansatt.dev.nav.no/minside/"),
    );
  });
});
