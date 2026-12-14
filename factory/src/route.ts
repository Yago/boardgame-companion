// Map intake's risk and surfaces to the job's agent set.
// Bun port of the reference factory/bin/route (Python).
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { type Config, REPO, Refused, loadConfig, realRunner } from "./common.ts";

export const USAGE = `Map intake's risk and surfaces to the job's agent set.

Usage: route <job-id>

Reads \`risk\` and \`surfaces\` from intake.md (through job.json), looks them up in
config.json's \`routing\` and \`surface_reviewers\` tables, and records the result
in job.json with \`job agents\`. Prints the agent set.`;

/** The reviewers (name → model) for an intake's risk and surfaces. */
export function routeReviewers(
  intake: { risk?: string; surfaces: string[] },
  config: Pick<Config, "routing" | "surface_reviewers">,
): Record<string, string> {
  const risk = config.routing[intake.risk ?? ""];
  if (!risk) {
    throw new Refused(
      `risk '${intake.risk}' isn't in config.json routing (${Object.keys(config.routing).join(", ")})`,
    );
  }
  const reviewers = { ...risk };
  for (const surface of intake.surfaces) {
    const extra = config.surface_reviewers[surface];
    if (!extra) {
      throw new Refused(
        `surface '${surface}' isn't in config.json surface_reviewers (${Object.keys(config.surface_reviewers).join(", ")})`,
      );
    }
    Object.assign(reviewers, extra);
  }
  return reviewers;
}

export function cli(argv: string[]) {
  const die = (msg: string): never => {
    console.error(`route: ${msg}`);
    process.exit(1);
  };
  if (argv.length !== 1) die("usage: route <job-id>");
  const jobId = argv[0]!;
  const factory = join(REPO, "factory");
  const jobBin = join(factory, "bin", "job");
  let res = realRunner([jobBin, "sync", jobId]);
  if (res.code !== 0) die(res.stderr.trim());
  const job = JSON.parse(readFileSync(join(factory, "jobs", jobId, "job.json"), "utf8"));
  if (!job.intake) die(`${jobId} has no intake.md`);
  let reviewers: Record<string, string> = {};
  try {
    reviewers = routeReviewers(job.intake, loadConfig(factory));
  } catch (e) {
    die((e as Error).message);
  }
  res = realRunner([jobBin, "agents", jobId, JSON.stringify({ reviewers })]);
  if (res.code !== 0) die(res.stderr.trim());
  console.log(
    `${jobId}: reviewers ` +
      Object.entries(reviewers)
        .map(([k, v]) => `${k} ${v}`)
        .join(", "),
  );
}
