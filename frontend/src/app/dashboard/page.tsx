import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/actions/user-actions";
import { UserDashboard } from "@/components/dashboard/user-dashboard";
import { DashboardLayout } from "@/components/dashboard/dashboard-layout";

export const runtime = 'nodejs';

export default async function DashboardPage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/");
  }

  return (
    <DashboardLayout user={user}>
      <UserDashboard />
    </DashboardLayout>
  );
}
