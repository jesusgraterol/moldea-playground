import Link from "next/link";
import { notFound } from "next/navigation";
import { readLaunch } from "../../../src/store/launches.ts";
import { assessReadiness } from "../../../src/domain/readiness.ts";
import { verifiedEvidence } from "../../../src/domain/evidence.ts";
import { currentBrief } from "../../../src/store/briefs.ts";
import { currentHandoff } from "../../../src/store/handoffs.ts";
import { Submit } from "../../ui/submit.tsx";
import { decideBriefAction, decideHandoffAction, draftHandoffAction, draftReadinessAction, reopenIssueAction, resolveIssueAction, verifyAction } from "../actions.ts";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return { title: readLaunch(id)?.plan.customer ?? "Implementation" };
}

export default async function Launch({ params, searchParams }: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ notice?: string }>;
}) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const state = readLaunch(id);
  if (!state) notFound();
  const { plan, revision } = state;
  const readiness = assessReadiness(state);
  const brief = currentBrief(id);
  const handoff = currentHandoff(id);
  const canDraftHandoff = brief?.status === "approved" && brief.revision === revision &&
    brief.recommendation === "ready" && readiness.ready;
  return <>
    <Link href="/">Back to launch queue</Link>
    <header className="intro"><div className="eyeline">{plan.stage} / {plan.segment}</div><h1>{plan.customer}</h1>
      <p>{plan.goal}</p><p>{plan.owner} · Target <time dateTime={plan.targetDate}>{plan.targetDate}</time></p>
    </header>
    {typeof query.notice === "string" && query.notice.length < 160 && <p className="notice" role="status">{query.notice}</p>}
    <div className="detail-grid">
      <div className="stack">
        <section className="panel"><div className="section-head"><h2>Readiness checklist</h2>
          <span>{readiness.requiredTotal - readiness.missing.length} of {readiness.requiredTotal} required</span></div>
          <ul className="rows">{plan.checkpoints.map((check) => {
            const proof = state.verified.get(check.id);
            const evidence = verifiedEvidence(state).filter((item) => item.kind === check.kind);
            return <li key={check.id} className="check">
              <div><strong>{check.title}</strong><p>{proof ? "Verified" : check.required ? "Required" : "Optional"}</p></div>
              {!proof && evidence.length > 0 && <form action={verifyAction} className="filters">
                <input type="hidden" name="launchId" value={id} />
                <input type="hidden" name="checkpointId" value={check.id} />
                <label>Evidence for {check.title}<select name="evidenceId" required>
                  {evidence.map((item) => <option value={item.id} key={item.id}>{item.title}</option>)}
                </select></label>
                <Submit quiet>Verify</Submit>
              </form>}
            </li>;
          })}</ul>
        </section>
        <section className="panel"><h2>Rollout issues</h2><ul className="rows">{plan.issues.map((issue) => <li key={issue.id} className="check">
          <div><strong>{issue.title}</strong><p>{state.resolved.has(issue.id) ? "Resolved" : issue.severity === "blocking" ? "Blocking" : "Advisory"} · {issue.owner}</p></div>
          <form action={state.resolved.has(issue.id) ? reopenIssueAction : resolveIssueAction}>
            <input type="hidden" name="launchId" value={id} /><input type="hidden" name="issueId" value={issue.id} />
            <Submit quiet>{state.resolved.has(issue.id) ? "Reopen" : "Mark resolved"}</Submit></form>
        </li>)}</ul></section>
        <section className="panel"><h2>Evidence register</h2><ul className="rows">{plan.evidence.map((item) => <li key={item.id}>
          <strong>{item.title}</strong> <span className="pill">{item.status}</span><p>{item.summary}</p>
        </li>)}</ul></section>
      </div>
      <div className="stack">
        <section className="panel"><h2>Readiness brief</h2>
          <p>{readiness.ready ? "All required checks are verified." : "Resolve the remaining requirements before launch."}</p>
          {brief && <div className="document">
            <div className="eyeline">{brief.revision === revision ? brief.status : "Outdated"} · {brief.recommendation}</div>
            <p>{brief.body.summary}</p><h3>Observations</h3><ul>{brief.body.observations.map((line, i) => <li key={i}>{line.text}</li>)}</ul>
            <h3>Next steps</h3><ul>{brief.body.nextSteps.map((line, i) => <li key={i}>{line.text}</li>)}</ul>
            {brief.status === "draft" && <form action={decideBriefAction} className="filters">
              <input type="hidden" name="launchId" value={id} /><input type="hidden" name="id" value={brief.id} />
              {brief.revision === revision && <Submit name="decision" value="approved">Approve brief</Submit>}
              <Submit name="decision" value="dismissed" quiet>Dismiss</Submit>
            </form>}
          </div>}
          <form action={draftReadinessAction}><input type="hidden" name="launchId" value={id} /><Submit>Draft readiness brief</Submit></form>
        </section>
        <section className="panel"><h2>Customer handoff</h2>
          {handoff && <div className="document">
            <div className="eyeline">{handoff.revision === revision && handoff.briefId === brief?.id ? handoff.status : "Outdated"}</div>
            <h3>{handoff.body.subject}</h3><p>{handoff.body.introduction}</p>
            <ul>{handoff.body.updates.map((update) => <li key={update.milestoneId}>{update.text}</li>)}</ul><p>{handoff.body.followUp}</p>
            {handoff.status === "approved" && canDraftHandoff && handoff.briefId === brief.id && handoff.revision === revision &&
              <p><Link href="/delivery">View customer delivery queue</Link></p>}
            {handoff.status === "draft" && <form action={decideHandoffAction} className="filters">
              <input type="hidden" name="launchId" value={id} /><input type="hidden" name="id" value={handoff.id} />
              {canDraftHandoff && handoff.briefId === brief.id && <Submit name="decision" value="approved">Approve handoff</Submit>}
              <Submit name="decision" value="dismissed" quiet>Dismiss</Submit>
            </form>}
          </div>}
          {canDraftHandoff ? <form action={draftHandoffAction}><input type="hidden" name="launchId" value={id} /><Submit>Draft handoff</Submit></form>
            : <p>Approve a current ready brief to prepare a customer handoff.</p>}
        </section>
      </div>
    </div>
  </>;
}
