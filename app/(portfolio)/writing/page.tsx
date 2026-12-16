import type { Metadata } from "next";
import ComingSoon from "@/components/ComingSoon";

export const metadata: Metadata = {
  title: "Writing",
  description: "Writing by Brian An.",
  alternates: { canonical: "/writing" },
  robots: { index: false },
};

export default function WritingPage() {
  return <ComingSoon title="Writing" />;
}
