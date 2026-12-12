import { DashboardPage } from "@frontend/views/dashboard-page";

export default function Page(props: { searchParams: Promise<{ student?: string }> }) {
  return <DashboardPage {...props} />;
}
