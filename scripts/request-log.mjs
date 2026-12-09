// Summarises the Workers Logs of `oembagsfactory` (URL, IP, outcome per
// Worker invocation). Static assets never reach the Worker and are not logged.
//
//   node scripts/request-log.mjs              # last 24 hours, summary tables
//   node scripts/request-log.mjs --hours 6    # other window
//   node scripts/request-log.mjs --csv out.csv  # also write one row per request
//
// Needs CLOUDFLARE_API_TOKEN. Logs are kept for 7 days.
const ACCOUNT = "25051d5cc4fd3edd4dce0880c7d0b28e";
const SERVICE = "oembagsfactory";

const args = process.argv.slice(2);
const option = (name) => {
  const index = args.indexOf(name);
  return index === -1 ? undefined : args[index + 1];
};
const hours = Number(option("--hours") ?? 24);
const csvPath = option("--csv");

// One query returns at most 2,000 events, so a full window is split in halves.
const PAGE_LIMIT = 2000;

async function query(from, to) {
  for (let attempt = 1; ; attempt += 1) {
    try {
      const response = await fetch(
        `https://api.cloudflare.com/client/v4/accounts/${ACCOUNT}/workers/observability/telemetry/query`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${process.env.CLOUDFLARE_API_TOKEN}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            queryId: "request-log",
            view: "events",
            timeframe: { from, to },
            parameters: {
              datasets: ["cloudflare-workers"],
              filters: [
                { key: "$metadata.service", operation: "eq", value: SERVICE, type: "string" },
                { key: "$workers.eventType", operation: "eq", value: "fetch", type: "string" },
              ],
              limit: PAGE_LIMIT,
            },
          }),
          signal: AbortSignal.timeout(30_000),
        },
      );
      const data = await response.json();
      if (!data.success) throw new Error(JSON.stringify(data.errors ?? data).slice(0, 300));
      const events = data.result.events.events;
      if (events.length < PAGE_LIMIT) return events;
      if (to - from <= 60_000) return events;
      const middle = Math.round((from + to) / 2);
      return [...(await query(from, middle)), ...(await query(middle, to))];
    } catch (error) {
      if (attempt >= 4) throw error;
      await new Promise((resolve) => setTimeout(resolve, 3000 * attempt));
    }
  }
}

const events = await query(Date.now() - hours * 3_600_000, Date.now());

// Console output is logged as well; only invocation logs have an outcome.
const rows = events.filter((event) => event.$workers?.outcome).map((event) => {
  const worker = event.$workers ?? {};
  const request = worker.event?.request ?? {};
  const headers = request.headers ?? {};
  return {
    ts: new Date(event.timestamp).toISOString(),
    ip: headers["cf-connecting-ip"] ?? "",
    url: request.url ?? "",
    path: request.path ?? "",
    ua: headers["user-agent"] ?? "",
    colo: request.cf?.colo ?? "",
    country: request.cf?.country ?? "",
    asn: request.cf?.asOrganization ?? "",
    status: worker.event?.response?.status ?? "",
    outcome: worker.outcome ?? "",
    cpu_ms: worker.cpuTimeMs ?? "",
    wall_ms: worker.wallTimeMs ?? "",
  };
});

const failed = rows.filter((row) => row.outcome !== "ok" && row.outcome !== "");
console.log(
  `Worker requests in the last ${hours} h: ${rows.length}, failed: ${failed.length}` +
    ` (${rows.length ? ((100 * failed.length) / rows.length).toFixed(1) : 0} %)`,
);

function table(title, key, top = 20) {
  const groups = new Map();
  for (const row of rows) {
    const keys = [].concat(key(row)).filter(Boolean);
    if (keys.length === 0) continue;
    const value = keys.join(" | ");
    const group = groups.get(value) ?? { total: 0, failed: 0 };
    group.total += 1;
    if (row.outcome !== "ok" && row.outcome !== "") group.failed += 1;
    groups.set(value, group);
  }
  console.log(`\n== ${title}`);
  const sorted = [...groups].sort((a, b) => b[1].failed - a[1].failed || b[1].total - a[1].total);
  console.log("requests  failed   rate  value");
  for (const [value, group] of sorted.slice(0, top)) {
    console.log(
      `${String(group.total).padStart(9)}  ${String(group.failed).padStart(6)}  ` +
        `${(100 * group.failed / group.total).toFixed(1).padStart(5)} %  ${value.slice(0, 110)}`,
    );
  }
  if (sorted.length > top) console.log(`  ... ${sorted.length - top} more`);
}

table("By IP", (row) => row.ip);
table("By country / network", (row) => [row.country, row.asn]);
table("By path", (row) => row.path, 30);
table("By colo", (row) => row.colo);
table("By outcome / status", (row) => [row.outcome, row.status]);
table("Failed by IP and path (top 30)", (row) => (row.outcome !== "ok" ? [row.ip, row.path] : []), 30);

if (csvPath) {
  const columns = Object.keys(rows[0] ?? {});
  const cell = (value) => `"${String(value).replaceAll('"', '""')}"`;
  const csv = [columns.join(","), ...rows.map((row) => columns.map((column) => cell(row[column])).join(","))];
  const { writeFileSync } = await import("node:fs");
  writeFileSync(csvPath, csv.join("\n"));
  console.log(`\nWrote ${rows.length} rows to ${csvPath}`);
}
