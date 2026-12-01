import type { IntakeConfig } from "./config";
import { IntakeForm } from "./intake-form";

/** Full-page shell for an intake form: eyebrow, heading, intro copy, then the form itself. */
export function IntakePage({ config }: { config: IntakeConfig }) {
  return (
    <section className="section_intake section-padding-top section-padding-bottom">
      <div className="small container">
        <IntakeForm config={config} />
      </div>
    </section>
  );
}
