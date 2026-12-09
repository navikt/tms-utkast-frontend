import StagingBanner from "@src/shared/staging-banner/StagingBanner";
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

const prUrl = "https://github.com/navikt/tms-utkast-frontend/pull/278";

const bannerText = (container: HTMLElement) => container.querySelector(".aksel-alert__wrapper")?.textContent;

describe("StagingBanner", () => {
  it("renders nothing without info", () => {
    const { container } = render(<StagingBanner info={null} />);

    expect(container).toBeEmptyDOMElement();
  });

  it("shows the PR on test", () => {
    const { container } = render(
      <StagingBanner
        info={{
          kind: "pr",
          number: "278",
          title: "Vis utkast fra flere kilder",
          prUrl,
          builtAt: "2026-11-25T13:02:00Z",
        }}
      />,
    );

    expect(bannerText(container)).toBe(
      "Staging · til test: «Vis utkast fra flere kilder» (#278) · oppdatert 25.11 kl. 14:02",
    );
    expect(screen.getByRole("link", { name: "#278" })).toHaveAttribute("href", prUrl);
  });

  it("shows main when nothing is on test", () => {
    const { container } = render(<StagingBanner info={{ kind: "idle", builtAt: "2026-11-25T14:30:00Z" }} />);

    expect(bannerText(container)).toBe("Staging · ingen sak til test nå · viser main per 25.11 kl. 15:30");
    expect(screen.queryByRole("link")).toBeNull();
  });

  it("is a small full-width info alert", () => {
    const { container } = render(<StagingBanner info={{ kind: "idle", builtAt: "2026-11-25T14:30:00Z" }} />);
    const alert = container.firstElementChild;

    expect(alert).toHaveAttribute("data-variant", "info");
    expect(alert).toHaveClass("aksel-alert--small", "aksel-alert--full-width");
  });

  it("leaves the time out when it is missing or invalid", () => {
    for (const builtAt of ["", "garbage"]) {
      const idle = render(<StagingBanner info={{ kind: "idle", builtAt }} />);

      expect(bannerText(idle.container)).toBe("Staging · ingen sak til test nå · viser main");

      const pr = render(<StagingBanner info={{ kind: "pr", number: "278", title: "Tittel", prUrl, builtAt }} />);

      expect(bannerText(pr.container)).toBe("Staging · til test: «Tittel» (#278)");
    }
  });

  it("uses Oslo time across midnight", () => {
    const winter = render(<StagingBanner info={{ kind: "idle", builtAt: "2026-11-25T23:30:00Z" }} />);

    expect(bannerText(winter.container)).toContain("per 26.11 kl. 00:30");

    const summer = render(<StagingBanner info={{ kind: "idle", builtAt: "2026-07-01T22:15:00Z" }} />);

    expect(bannerText(summer.container)).toContain("per 02.07 kl. 00:15");
  });

  it("uses a 24-hour clock whatever the runtime locale does", async () => {
    const RealDateTimeFormat = Intl.DateTimeFormat;

    class EnglishDateTimeFormat extends RealDateTimeFormat {
      constructor(_locales?: Intl.LocalesArgument, options?: Intl.DateTimeFormatOptions) {
        super("en-US", options);
      }
    }

    Object.defineProperty(Intl, "DateTimeFormat", { value: EnglishDateTimeFormat, configurable: true });

    try {
      vi.resetModules();
      const { default: Banner } = await import("@src/shared/staging-banner/StagingBanner");
      const { container } = render(<Banner info={{ kind: "idle", builtAt: "2026-11-25T13:02:00Z" }} />);

      expect(bannerText(container)).toContain("per 25.11 kl. 14:02");
    } finally {
      Object.defineProperty(Intl, "DateTimeFormat", { value: RealDateTimeFormat, configurable: true });
      vi.resetModules();
    }
  });

  it("renders the title as text", () => {
    const title = 'Vergemål: <b>æøå</b> & "test"';
    const { container } = render(
      <StagingBanner info={{ kind: "pr", number: "278", title, prUrl, builtAt: "2026-11-25T13:02:00Z" }} />,
    );

    expect(container.querySelector("b")).toBeNull();
    expect(bannerText(container)).toContain(`«${title}»`);
  });
});
