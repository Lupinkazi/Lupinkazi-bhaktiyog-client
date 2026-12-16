import Link from "next/link";

export default function ContentPager({next, cursor, section, category, param = "cursor", other}: {
  next?: string;
  cursor?: string;
  section?: string;
  category?: string;
  param?: string;
  other?: Record<string,string>;
}) {
  if (!next && !cursor) return null;
  const query = {...other, section, category};
  return (
    <nav aria-label="पृष्ठहरू" className="site-container">
      {cursor && <Link prefetch={false} href={{query}}>पहिलो पृष्ठ</Link>}
      {" "}
      {next && <Link prefetch={false} href={{query:{...query,[param]:next}}}>अर्को पृष्ठ →</Link>}
    </nav>
  );
}
