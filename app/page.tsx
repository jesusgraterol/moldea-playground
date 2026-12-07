import Link from "next/link";
import { launchQueue } from "../src/store/launches.ts";
import { stages } from "../src/domain/contracts.ts";
import { launchHref } from "./ui/navigation.ts";

export const dynamic = "force-dynamic";

export default async function Queue({ searchParams }: { searchParams: Promise<{ stage?: string }> }) {
  const params = await searchParams;
  const stage = stages.find((item) => item === params.stage) ?? "";
  const queue = launchQueue();
  const visible = queue.filter((plan) => !stage || plan.stage === stage);
  return <>
    <header className="intro"><h1>Launch queue</h1><p>Check which customer implementations are ready and see what needs attention before handoff.</p></header>
    <dl className="metrics">
      <div><dt>Implementations</dt><dd>{queue.length}</dd></div>
      <div><dt>Ready for review</dt><dd>{queue.filter((plan) => plan.readiness.ready).length}</dd></div>
      <div><dt>Open blockers</dt><dd>{queue.reduce((sum, plan) => sum + plan.readiness.blockers.length, 0)}</dd></div>
    </dl>
    <section aria-labelledby="upcoming">
      <div className="section-head"><h2 id="upcoming">Upcoming launches</h2>
        <form className="filters" action="/"><label>Stage <select name="stage" defaultValue={stage}>
          <option value="">All stages</option>{stages.map((item) => <option key={item}>{item}</option>)}
        </select></label><button className="quiet">Apply</button></form>
      </div>
      {visible.length ? <ul className="list">{visible.map((plan) => <li key={plan.id} className="queue-row">
        <div><Link className="row-link" href={launchHref(plan.id)}>{plan.customer}</Link><p>{plan.goal}</p></div>
        <div><span className="pill">{plan.stage}</span><p>{plan.owner}</p></div>
        <div><time dateTime={plan.targetDate}>{plan.targetDate}</time>
          <p>{plan.readiness.ready ? "Ready for review" : plan.readiness.blockers.length ? "Blocked" : "Checks remaining"}</p></div>
      </li>)}</ul> : <p className="panel">No launches match this stage.</p>}
    </section>
  </>;
}
