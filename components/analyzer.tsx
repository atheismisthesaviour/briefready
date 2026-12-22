"use client";
import { useState } from "react";
import { analyzeClientRequest } from "@/lib/analysis";
import type { AnalysisResult, SaveAnalysisPayload } from "@/types/analysis";
import { saveAnalysisAction } from "@/lib/database/actions";

const SAMPLE = "Hi, we need a new 5-page website for our furniture studio before our spring launch. It must include a project gallery, a contact form, and a mobile-friendly layout. We want it to feel modern and clean, maybe with a journal section later. No online store or checkout is needed for now.";
const box = "border border-grid-border bg-surface p-5";
const btn = "border border-grid-border px-5 py-3 font-mono text-xs uppercase tracking-wider disabled:opacity-40";

function toBrief(r: AnalysisResult) {
  const list = (title: string, items: string[]) =>
    `${title}\n${items.length ? items.map((i) => `- ${i}`).join("\n") : "- None"}`;
  const of = (c: string) => r.requirements.filter((x) => x.classification === c).map((x) => x.requirementText);
  return [
    "PROJECT BRIEF",
    list("Confirmed", of("confirmed")),
    list("Unclear", of("unclear")),
    list("Missing", of("missing")),
    list("Excluded", r.negatedStatements.map((n) => n.quote)),
    list("Deliverables", r.deliverables.map((d) => d.title)),
    list("Questions for the client", r.clarificationQuestions.map((q) => q.questionText)),
  ].join("\n\n");
}

export function Analyzer() {
  const [text, setText] = useState("");
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [brief, setBrief] = useState("");
  const [status, setStatus] = useState("");
  const [projectName, setProjectName] = useState("");
  const [includeSource, setIncludeSource] = useState(false);
  const [saving, setSaving] = useState(false);

  function run() {
    const r = analyzeClientRequest({ text, projectType: "website_development" });
    setResult(r);
    setBrief(toBrief(r));
    setProjectName("");
    setStatus("");
  }

  async function saveProject() {
    if (!result || !projectName.trim()) return;
    setSaving(true);
    setStatus("");
    const payload: SaveAnalysisPayload = {
      projectName: projectName.trim(),
      projectType: "website_development",
      description: `Website Development project — ${result.requirements.length} extracted requirements`,
      includeSourceMaterial: includeSource,
      ...(includeSource
        ? { sourceMaterial: { originalText: text, sourceType: "pasted_text" as const } }
        : {}),
      result,
    };
    try {
      const response = await saveAnalysisAction(payload);
      if (response.error) {
        setStatus(response.error);
      } else {
        setStatus("Project saved successfully. Open your dashboard to view it.");
      }
    } catch {
      setStatus("Could not save the project. Please sign in and check your Supabase configuration.");
    } finally {
      setSaving(false);
    }
  }

  function download() {
    const url = URL.createObjectURL(new Blob([brief], { type: "text/plain" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "project-brief.txt";
    a.click();
    URL.revokeObjectURL(url);
  }

  const groups = result
    ? [
        ...(["confirmed", "unclear", "missing"] as const).map((c) => ({
          name: c,
          items: result.requirements.filter((x) => x.classification === c).map((x) => ({ text: x.requirementText, quote: x.originalQuote })),
        })),
        { name: "excluded", items: result.negatedStatements.map((n) => ({ text: n.quote, quote: null })) },
      ]
    : [];

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6">
      <h1 className="font-display text-3xl font-bold uppercase text-ink sm:text-4xl">Analyze a client request</h1>
      <p className="text-ink-muted">Paste the client’s message. Analysis runs in your browser. Nothing is saved unless you explicitly choose to save a project.</p>
      <textarea aria-label="Client message" value={text} rows={8}
        onChange={(e) => { setText(e.target.value); setResult(null); }}
        placeholder="Paste the email or chat message here"
        className="w-full border border-grid-border bg-surface p-4 text-ink" />
      <div className="flex flex-wrap gap-3">
        <button type="button" onClick={run} disabled={!text.trim()} className={`${btn} bg-accent text-ink`}>Analyze request</button>
        <button type="button" onClick={() => { setText(SAMPLE); setResult(null); }} className={btn}>Use sample message</button>
        <button type="button" disabled={!text} onClick={() => { setText(""); setResult(null); }} className={btn}>Clear</button>
      </div>
      {result && (
        <>
          <div className="grid gap-4 md:grid-cols-2">
            {groups.map((g) => (
              <section key={g.name} className={box}>
                <h2 className="font-display text-lg font-semibold uppercase">{g.name} ({g.items.length})</h2>
                <ul className="mt-3 space-y-3 text-sm">
                  {g.items.map((i, n) => (
                    <li key={n}>{i.text}{i.quote && <q className="mt-1 block font-mono text-xs text-ink-muted">{i.quote}</q>}</li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
          <label className="block font-display text-lg font-semibold uppercase" htmlFor="brief">Editable brief</label>
          <textarea id="brief" value={brief} rows={18} onChange={(e) => { setBrief(e.target.value); setStatus(""); }}
            className="w-full border border-grid-border bg-surface p-4 font-mono text-xs text-ink" />
          <section className={`${box} mt-5 space-y-3`}>
            <h2 className="font-display text-lg font-semibold uppercase">Save to your workspace</h2>
            <p className="text-sm text-ink-muted">Sign in is required. Your original client message is not saved unless you explicitly select the option below.</p>
            <input aria-label="Project name" value={projectName} onChange={(e) => setProjectName(e.target.value)}
              placeholder="Project name" maxLength={160}
              className="w-full border border-grid-border bg-canvas p-3 text-sm text-ink" />
            <label className="flex items-start gap-2 text-sm text-ink-muted">
              <input type="checkbox" checked={includeSource} onChange={(e) => setIncludeSource(e.target.checked)} className="mt-1" />
              Also save the original client message as source material
            </label>
            <div className="flex flex-wrap gap-3">
              <button type="button" className={`${btn} bg-accent`} disabled={!projectName.trim() || saving}
                onClick={saveProject}>{saving ? "Saving..." : "Save project to Supabase"}</button>
              <a href="/login?next=%2Fanalyze" className={`${btn} inline-block`}>Sign in / Create account</a>
            </div>
          </section>
          <button type="button" className={btn}
            onClick={() => navigator.clipboard.writeText(brief).then(() => setStatus("Brief copied"), () => setStatus("Copy failed. Select the text and copy it."))}>
            Copy brief
          </button>
          <button type="button" className={`${btn} ml-3`} onClick={download}>Download brief</button>
          <span role="status" className="ml-3 text-sm">{status}</span>
        </>
      )}
    </div>
  );
}
