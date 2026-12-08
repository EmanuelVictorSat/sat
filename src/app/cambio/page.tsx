import type { Metadata } from "next";
import { CambioSection } from "@/features/cambio/cambio-section";
import "@/styles/cambio.css";

export const metadata: Metadata = {
	title: "Câmbio",
};

export default function CambioPage() {
	return <CambioSection />;
}
