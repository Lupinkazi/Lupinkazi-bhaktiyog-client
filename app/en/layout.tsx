import PublicLayout from "@/app/(client)/PublicLayout";

export default function Layout({ children }: { children: React.ReactNode }) {
  return <PublicLayout locale="en">{children}</PublicLayout>;
}
