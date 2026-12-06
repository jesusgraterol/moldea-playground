import Link from "next/link";
import { listIdeasWithDemand } from "../../src/ideas/repository.ts";
import { PageTitle } from "../ui/page-title.tsx";

export const metadata = { title: "Ideas" };
export const dynamic = "force-dynamic";

export default function Ideas() {
  const ideas = listIdeasWithDemand();
  return <>
    <PageTitle title="Ideas">Compare demand and open the customer feedback behind each idea.</PageTitle>
    <ul className="list panel">{ideas.map((idea) => <li key={idea.id} className="idea-row">
      <div>
        <Link href={`/ideas/${idea.id}`}>{idea.title}</Link>
        <div className="secondary">{idea.area} · {idea.stage}</div>
      </div>
      <span><strong>{idea.demand}</strong> {idea.demand === 1 ? "account" : "accounts"}</span>
    </li>)}</ul>
  </>;
}
