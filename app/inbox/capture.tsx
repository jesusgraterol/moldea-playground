import { areas, channels, type Account } from "../../src/feedback/contracts.ts";
import { Submit } from "../ui/submit.tsx";
import { captureFeedback } from "./actions.ts";

export function CaptureFeedback({ accounts }: { accounts: Account[] }) {
  return <details className="panel capture">
    <summary>Log customer feedback</summary>
    <form action={captureFeedback} className="capture-form">
      <label>Customer account
        <select name="accountId" required defaultValue="">
          <option value="" disabled>Select an account</option>
          {accounts.map((account) => <option key={account.id} value={account.id}>{account.name}</option>)}
        </select>
      </label>
      <label>Product area
        <select name="area">{areas.map((area) => <option key={area}>{area}</option>)}</select>
      </label>
      <label>Channel
        <select name="channel">{channels.map((channel) => <option key={channel}>{channel}</option>)}</select>
      </label>
      <label className="wide">Title <input name="title" required minLength={4} maxLength={100} /></label>
      <label className="wide">What did the customer say?
        <textarea name="body" required minLength={15} maxLength={1600} rows={4} />
      </label>
      <div className="wide"><Submit pending="Saving…">Add to inbox</Submit></div>
    </form>
  </details>;
}
