import Link from "next/link";

export default function ContentPager({next, cursor, section}: {
  next?: string;
  cursor?: string;
  section?: string;
}) {
  if (!next && !cursor) return null;
  const query = section ? {section} : {};
  return (
    <nav aria-label="पृष्ठहरू" className="site-container">
      {cursor && <Link prefetch={false} href={{query}}>पहिलो पृष्ठ</Link>}
      {" "}
      {next && <Link prefetch={false} href={{query:{...query,cursor:next}}}>अर्को पृष्ठ →</Link>}
    </nav>
  );
}
