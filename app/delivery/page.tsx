import Link from "next/link";
import { deliveryChannels } from "../../src/domain/contracts.ts";
import { deliveryChannelLabels } from "../../src/domain/deliveries.ts";
import { listDeliveries, listDeliveryTargets } from "../../src/store/deliveries.ts";
import { listFollowUps } from "../../src/store/follow-ups.ts";
import { launchHref } from "../ui/navigation.ts";
import { Submit } from "../ui/submit.tsx";
import { draftFollowUpAction, recordDeliveryAction } from "./actions.ts";

export const metadata = { title: "Delivery" };
export const dynamic = "force-dynamic";

export default async function Delivery({ searchParams }: { searchParams: Promise<{ notice?: string }> }) {
  const { notice } = await searchParams;
  const targets = listDeliveryTargets();
  const receipts = listDeliveries();
  const followUps = listFollowUps();
  return <>
    <header className="intro"><h1>Delivery</h1>
      <p>Record when an approved handoff reached the customer and keep the delivery reference for follow-up.</p>
    </header>
    {typeof notice === "string" && notice.length < 160 && <p className="notice" role="status">{notice}</p>}
    <div className="stack">
      <section className="panel" aria-labelledby="delivery-queue">
        <h2 id="delivery-queue">Awaiting delivery receipt</h2>
        {targets.length === 0 ? <p>Approved handoffs appear here when they are ready for delivery.</p> :
          <ul className="rows">{targets.map((target) => <li key={target.handoffId}>
            <Link className="row-link" href={launchHref(target.launchId)}>{target.customer}</Link>
            <p>{target.subject} · {target.owner}</p>
            <p>{deliveryChannelLabels[target.delivery.channel]} · {target.delivery.opensOn} to {target.delivery.closesOn}</p>
            <form action={recordDeliveryAction} className="filters">
              <input type="hidden" name="launchId" value={target.launchId} />
              <input type="hidden" name="handoffId" value={target.handoffId} />
              <label>Delivered on<input type="date" name="deliveredOn"
                min={target.delivery.opensOn} max={target.delivery.closesOn} required /></label>
              <label>Channel<select name="channel" defaultValue={target.delivery.channel}>
                {deliveryChannels.map((channel) => <option key={channel} value={channel}>{deliveryChannelLabels[channel]}</option>)}
              </select></label>
              <label>Delivery reference<input name="reference" required minLength={3} maxLength={120} /></label>
              <Submit quiet>Record delivery</Submit>
            </form>
          </li>)}</ul>}
      </section>
      <section className="panel" aria-labelledby="delivery-history">
        <h2 id="delivery-history">Recorded deliveries</h2>
        {receipts.length === 0 ? <p>No deliveries recorded yet.</p> :
          <ul className="rows">{receipts.map((receipt) => {
            const draft = followUps.get(receipt.handoffId);
            return <li key={receipt.handoffId}>
            <Link className="row-link" href={launchHref(receipt.launchId)}>{receipt.customer}</Link>
            <p>{receipt.subject} · {deliveryChannelLabels[receipt.channel]} · <time dateTime={receipt.deliveredOn}>{receipt.deliveredOn}</time></p>
            <p>Reference {receipt.reference}</p>
            {draft ? <div className="document">
              <h3>Support follow-up draft</h3><p>{draft.summary}</p>
              <p>Check in by <time dateTime={draft.checkInOn}>{draft.checkInOn}</time></p>
              <ul>{draft.actions.map((action, index) => <li key={index}>{action.owner} · {action.text}</li>)}</ul>
            </div> : <form action={draftFollowUpAction}>
              <input type="hidden" name="launchId" value={receipt.launchId} />
              <input type="hidden" name="handoffId" value={receipt.handoffId} />
              <Submit quiet>Draft support follow-up</Submit>
            </form>}
          </li>;
          })}</ul>}
      </section>
    </div>
  </>;
}
