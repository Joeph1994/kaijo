import type { IntakeConfig } from "./config";
import { IntakeForm } from "./intake-form";

/** Full-page shell for an intake form: eyebrow, heading, intro copy, then the form itself. */
export function IntakePage({ config }: { config: IntakeConfig }) {
  return (
    <section className="section_intake section-padding-top section-padding-bottom">
      <div className="small container">
        <div className="intake_header">
          <h1 data-scramble="scroll" className="section-eyebrow">
            {config.eyebrow}
          </h1>
          <h2 className="intake_heading">{config.heading}</h2>
          <div className="intake_intro">
            {config.intro.map((line) => (
              <p key={line}>{line}</p>
            ))}
          </div>
        </div>
        <IntakeForm config={config} />
      </div>
    </section>
  );
}
