import type { Metadata } from "next";

import { AstaChat } from "@/components/asta/asta-chat";

export const metadata: Metadata = {
  title: "ASTA | MiniCoders",
  description:
    "Chat with ASTA, your friendly AI coding tutor for Python, JavaScript, lessons, and problems.",
};

export default function AstaPage() {
  return (
    <main className="px-3 py-5 sm:px-5">
      <div className="mx-auto w-full max-w-7xl">
        <AstaChat />
      </div>
    </main>
  );
}
