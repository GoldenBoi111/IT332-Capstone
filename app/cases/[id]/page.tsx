import { notFound } from "next/navigation";
import Experience from "../../Experience";
import CaseAccount from "../../components/CaseAccount";
import { getCase } from "../../lib/cases";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const record = getCase((await params).id);
  if (!record) notFound();
  return <Experience page="cases"><section className="learning-section"><div className="container case-full">
    <a className="text-link" href="/cases">← All cases</a>
    <p className="case-context">{record.year} · {record.location} · {record.kind}</p>
    <div className="learning-heading"><h1>{record.title}</h1></div>
    <p className="case-intro">{record.description}</p>
    <div className="case-amount"><strong>{record.amount}</strong><span>{record.unit}</span></div>
    <CaseAccount record={record} />
  </div></section></Experience>;
}
