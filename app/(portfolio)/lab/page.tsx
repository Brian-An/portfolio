import type { Metadata } from "next";
import ComingSoon from "@/components/ComingSoon";

export const metadata: Metadata = {
  title: "Lab",
  description: "Experiments and small builds by Brian An.",
  alternates: { canonical: "/lab" },
  robots: { index: false },
};

export default function LabPage() {
  return <ComingSoon title="Lab" />;
}
