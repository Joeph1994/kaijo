"use client";

import * as React from "react";
import type { IntakeConfig, IntakeField } from "./config";

type Status = "idle" | "sending" | "success" | "error";

/**
 * The shared intake form. Driven entirely by an `IntakeConfig`, so the workshop and portfolio-review
 * pages differ only in their field list. Mirrors the site's enquiry form: JSON POST, honeypot, and an
 * on-page success state (there is no auto-reply email — this message is the confirmation).
 */
export function IntakeForm({ config }: { config: IntakeConfig }) {
  const formId = React.useId();
  const [answers, setAnswers] = React.useState<Record<string, string>>({});
  const [company, setCompany] = React.useState(""); // honeypot
  const [status, setStatus] = React.useState<Status>("idle");
  const [error, setError] = React.useState<string | null>(null);

  const set = (name: string, value: string) => setAnswers((prev) => ({ ...prev, [name]: value }));

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "sending") {
      return;
    }
    setStatus("sending");
    setError(null);
    try {
      const res = await fetch(config.endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ company, answers }),
      });
      const data = (await res.json().catch(() => null)) as { ok?: boolean; error?: string } | null;
      if (!res.ok || !data?.ok) {
        setError(data?.error ?? "Something went wrong. Please try again.");
        setStatus("error");
        return;
      }
      setStatus("success");
    } catch {
      setError("Couldn't reach the server. Please check your connection and try again.");
      setStatus("error");
    }
  }

  if (status === "success") {
    return (
      <div className="intake_success" role="status">
        <p className="intake_success-title">{config.successTitle}</p>
        <p className="intake_success-body">{config.successBody}</p>
      </div>
    );
  }

  return (
    <>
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
      <form className="intake_form" onSubmit={handleSubmit} noValidate>
        {config.fields.map((field) => (
          <IntakeFieldRow
            key={field.name}
            field={field}
            formId={formId}
            value={answers[field.name] ?? ""}
            onChange={(value) => set(field.name, value)}
          />
        ))}

        {/* Honeypot — hidden from people, tempting to bots. */}
        <div className="intake_honeypot" aria-hidden="true">
          <label htmlFor={`${formId}-company`}>Company</label>
          <input
            id={`${formId}-company`}
            type="text"
            name="company"
            tabIndex={-1}
            autoComplete="off"
            value={company}
            onChange={(event) => setCompany(event.target.value)}
          />
        </div>

        {status === "error" && error && (
          <p className="intake_error" role="alert">
            {error}
          </p>
        )}

        <button className="intake_button" type="submit" disabled={status === "sending"}>
          {status === "sending" ? "Sending…" : config.submitLabel}
        </button>
      </form>
    </>
  );
}

function IntakeFieldRow({
  field,
  formId,
  value,
  onChange,
}: {
  field: IntakeField;
  formId: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const id = `${formId}-${field.name}`;

  if (field.type === "note") {
    return (
      <aside className="intake_note">
        <p className="intake_note-title">{field.label}</p>
        {field.body && <p className="intake_note-body">{field.body}</p>}
        {field.link && (
          <a className="intake_note-link" href={field.link.href} target="_blank" rel="noopener noreferrer">
            {field.link.text} ↗
          </a>
        )}
      </aside>
    );
  }

  if (field.type === "radio") {
    return (
      <fieldset className="intake_field intake_field--radio">
        <legend className="intake_label">{field.label}</legend>
        <div className="intake_radios">
          {(field.options ?? []).map((option) => {
            const optionId = `${id}-${option.replace(/\s+/g, "-").toLowerCase()}`;
            return (
              <label key={option} className="intake_radio" htmlFor={optionId}>
                <input
                  id={optionId}
                  type="radio"
                  name={field.name}
                  value={option}
                  checked={value === option}
                  onChange={() => onChange(option)}
                />
                <span>{option}</span>
              </label>
            );
          })}
        </div>
        {field.help && <p className="intake_help">{field.help}</p>}
      </fieldset>
    );
  }

  return (
    <div className="intake_field">
      <label className="intake_label" htmlFor={id}>
        {field.label}
        {field.required && <span className="intake_required"> *</span>}
      </label>
      {field.type === "textarea" ? (
        <textarea
          id={id}
          className="intake_textarea"
          name={field.name}
          rows={field.rows ?? 3}
          required={field.required}
          placeholder={field.placeholder}
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
      ) : (
        <input
          id={id}
          className="intake_input"
          type={field.type}
          name={field.name}
          required={field.required}
          placeholder={field.placeholder}
          autoComplete={field.type === "email" ? "email" : field.type === "tel" ? "tel" : "off"}
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
      )}
      {field.help && <p className="intake_help">{field.help}</p>}
    </div>
  );
}
