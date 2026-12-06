export function PageTitle({ title, children }: { title: string; children?: React.ReactNode }) {
  return <header className="page-title"><h1>{title}</h1>{children && <p>{children}</p>}</header>;
}
