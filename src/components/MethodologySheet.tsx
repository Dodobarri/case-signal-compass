import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

function Section({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section aria-labelledby={id} className="mt-6 first:mt-0">
      <h3 id={id} className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
        {title}
      </h3>
      <div className="mt-2 space-y-2 text-sm leading-relaxed text-foreground">{children}</div>
    </section>
  );
}

export function MethodologySheet({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="overflow-y-auto sm:max-w-lg">
        <SheetHeader>
          <SheetTitle>Ontology &amp; Method</SheetTitle>
          <SheetDescription>
            How the case file is built, who built it, and how it would run in production.
          </SheetDescription>
        </SheetHeader>
        <div className="px-4 pb-6">
          <Section id="case-scope" title="Case scope">
            <p>
              One frozen case file: the cobalt value chain under the DRC ARECOMS export quota regime
              (96,600 t/year cap for 2026-2027). 92 source-linked signals, frozen as of 29 January
              2026.
            </p>
            <p>
              Critical mineral chokepoints concentrate risk: a single corridor, refiner or quota
              decision can reprice an entire input chain. This dashboard makes that exposure
              observable, source-linked and testable, which is what industrial supply-chain
              resilience work needs before it needs forecasting.
            </p>
          </Section>

          <Section id="team" title="Team &amp; attribution">
            <ul className="list-disc space-y-1 pl-5">
              <li>
                <span className="font-medium">Edoardo Barca</span> — Team Lead; domain ontology,
                signal taxonomy, KPI trigger logic and escalation architecture.
              </li>
              <li>
                <span className="font-medium">Yury Koloskov</span> (Sciences Po) — Economic research
                and technical brainstorming.
              </li>
              <li>
                <span className="font-medium">Aruna Rajeev</span> (Sciences Po) — Visuals and
                communications.
              </li>
            </ul>
          </Section>

          <Section id="ontology" title="Relational ontology">
            <p>The data model is a simple chain, not a black box:</p>
            <ol className="list-decimal space-y-1 pl-5">
              <li>
                <span className="font-medium">Signal</span> — an observed event with a family
                (Political, Societal, In-Country, Out-of-Country), a confidence level (High, Medium,
                Estimate), a direction (Risk-up / Risk-down) and a{" "}
                <span className="font-mono text-xs">source_url</span> for human verification.
              </li>
              <li>
                <span className="font-medium">ChainNode</span> — one stage (Mine → Corridor →
                Refiner → Plant) inside a <span className="font-mono text-xs">ChainMapRow</span>{" "}
                supply pool (DRC hydroxide, Indonesian MHP, recycled units).
              </li>
              <li>
                <span className="font-medium">Kpi</span> — six indicators with green / yellow / red
                status thresholds triggered by observable events.
              </li>
              <li>
                <span className="font-medium">Scenario</span> — escalation stages with explicit
                triggers, chain moves and decide-by dates.
              </li>
            </ol>
          </Section>

          <Section id="pipeline" title="Ingestion &amp; auditability architecture">
            <p>
              V1 of this prototype runs on a curated static JSON baseline (
              <span className="font-mono text-xs">caseData.json</span>), so every number on screen
              can be traced to a source by hand.
            </p>
            <p>The production trade-off ladder, in order of auditability:</p>
            <ol className="list-decimal space-y-1 pl-5">
              <li>
                Deterministic entity/keyword rules over allowlisted sources — highest auditability,
                lowest recall.
              </li>
              <li>
                Classical NLP/NER and semantic embeddings — handles phrasing drift without
                generative hallucination.
              </li>
              <li>
                Schema-constrained extraction — always anchored to{" "}
                <span className="font-mono text-xs">source_url</span> so a human can verify any
                claim.
              </li>
            </ol>
          </Section>
        </div>
      </SheetContent>
    </Sheet>
  );
}
