import type { Metadata } from "next";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Analyzer } from "@/components/analyzer";

export const metadata: Metadata = {
  title: "Analyze a request — BriefReady",
  description: "Turn a website client’s message into an editable project brief.",
};

export default function AnalyzePage() {
  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <SiteHeader />

      <div className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col border-x border-grid-border">
        <main
          id="main-content"
          className="flex flex-1 flex-col justify-center border-b border-grid-border px-6 py-16 sm:px-10 lg:px-16"
        >
          <Analyzer />
        </main>

        <SiteFooter />
      </div>
    </div>
  );
}
