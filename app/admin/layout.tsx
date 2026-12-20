import Document from "../Document";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { sessionName, validSession } from "@/lib/server/admin-session";
import AdminGuard from "./admin-guard";
import "./dashboard.css";

export const metadata = {title:"प्रशासन | भक्ति योग फाउण्डेशन नेपाल", robots:{index:false,follow:false}};

export default async function AdminLayout({children}:{children:React.ReactNode}) {
  if (!validSession((await cookies()).get(sessionName)?.value)) redirect("/login");
  return <Document><AdminGuard>{children}</AdminGuard></Document>;
}
