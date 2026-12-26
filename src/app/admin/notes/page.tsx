export const dynamic = "force-dynamic";
import { redirect } from "next/navigation";
import { verifyAdmin } from "@/lib/verifyAdmin";
import Manager from "./Manager";
export default async function Page() {
  if (!(await verifyAdmin())) redirect("/admin/login");
  return <Manager />;
}
