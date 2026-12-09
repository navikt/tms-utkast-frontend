export type StagingInfo =
  | {
      kind: "pr";
      number: string;
      title: string;
      prUrl: string;
      builtAt: string;
    }
  | { kind: "idle"; builtAt: string };

interface StagingEnv {
  STAGING_SLOT?: string;
  STAGING_PR?: string;
  STAGING_TITLE?: string;
  STAGING_PR_URL?: string;
  STAGING_BUILT_AT?: string;
}

const unknownTitle = "(ukjent tittel)";

const decodeTitle = (encoded: string) => {
  if (!/^[A-Za-z0-9_-]+$/.test(encoded) || encoded.length % 4 === 1) {
    return unknownTitle;
  }

  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(Buffer.from(encoded, "base64url"));
  } catch {
    return unknownTitle;
  }
};

export const readStagingInfo = (env: StagingEnv): StagingInfo | null => {
  if (env.STAGING_SLOT !== "true") {
    return null;
  }

  const builtAt = env.STAGING_BUILT_AT ?? "";

  if (!env.STAGING_PR) {
    return { kind: "idle", builtAt };
  }

  return {
    kind: "pr",
    number: env.STAGING_PR,
    title: decodeTitle(env.STAGING_TITLE ?? ""),
    prUrl: env.STAGING_PR_URL ?? "",
    builtAt,
  };
};
