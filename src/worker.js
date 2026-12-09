// Starts the GitHub Actions update jobs on a timer. Everything a visitor sees is a static file in ./public.
//
// GitHub's own scheduler can run hours late, so Cloudflare's cron (see "triggers" in wrangler.jsonc)
// asks GitHub to run the workflows. Needs a secret named GITHUB_TOKEN: a fine-grained token for this
// repository only, with "Actions: read and write". Without it the workflows' own schedules still run.

const REPO = "jzselby/great-salt-lake";
// Which job each cron line in wrangler.jsonc starts. Times are UTC.
export const SCHEDULE = {
  "23 1 * * *": ["update.yml"],
  "17 9 1 2,5,8,11 *": ["outline.yml"],
};

async function dispatch(workflow, token) {
  const res = await fetch(`https://api.github.com/repos/${REPO}/actions/workflows/${workflow}/dispatches`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      "User-Agent": "great-salt-lake-scheduler",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ ref: "main" }),
  });
  if (!res.ok) throw new Error(`${workflow}: GitHub answered ${res.status} ${(await res.text()).slice(0, 200)}`);
  return workflow;
}

export default {
  async scheduled(event, env) {
    if (!env.GITHUB_TOKEN) {
      console.error("GITHUB_TOKEN secret is not set; relying on the workflows' own schedules");
      return;
    }
    const workflows = SCHEDULE[event.cron] || [];
    if (!workflows.length) console.error(`no job is mapped to cron "${event.cron}"`);
    const results = await Promise.allSettled(workflows.map((w) => dispatch(w, env.GITHUB_TOKEN)));
    for (const r of results) {
      if (r.status === "fulfilled") console.log(`started ${r.value}`);
      else console.error(String(r.reason));
    }
    if (results.some((r) => r.status === "rejected")) throw new Error("one or more update jobs failed to start");
  },

  // Only reached for paths that are not files in ./public.
  async fetch(request, env) {
    return env.ASSETS.fetch(request);
  },
};
