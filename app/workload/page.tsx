import { launchQueue } from "../../src/store/launches.ts";
import { summarizeWorkload } from "../../src/domain/workload.ts";

export const metadata = { title: "Workload" };
export const dynamic = "force-dynamic";

export default function Workload() {
  const owners = summarizeWorkload(launchQueue());
  return <>
    <header className="intro"><h1>Workload</h1><p>See active implementations and blockers by owner.</p></header>
    <ul className="list">{owners.map((row) => <li className="queue-row" key={row.owner}>
      <strong>{row.owner}</strong><span>{row.launches} active · {row.ready} ready</span>
      <span>{row.blockers} {row.blockers === 1 ? "blocker" : "blockers"} · {row.missing} required checks open</span>
    </li>)}</ul>
  </>;
}
