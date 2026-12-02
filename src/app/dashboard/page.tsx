import type { Metadata } from "next";
import { PageContainer } from "@/components/layout/page-container";
import { DashboardContent } from "@/features/dashboard/dashboard-content";

export const metadata: Metadata = {
	title: "Dashboard",
};

export default function DashboardPage() {
	return (
		<PageContainer size="md">
			<DashboardContent />
		</PageContainer>
	);
}
