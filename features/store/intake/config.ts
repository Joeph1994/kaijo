import type { IntakeKind } from "./links";

/**
 * Field definitions for the two intake forms, shared by the client form and the server route (which
 * uses the labels to build the email + Studio record). Plain data — no "use client" — so it imports
 * cleanly on both sides. Only name + email are required; everything else is optional so the form stays
 * a couple of minutes' work.
 */
export type IntakeFieldType = "text" | "email" | "tel" | "textarea" | "radio" | "note";

export type IntakeField = {
  name: string;
  type: IntakeFieldType;
  label: string;
  required?: boolean;
  help?: string;
  placeholder?: string;
  rows?: number;
  options?: string[];
  /** For `note` blocks: static guidance plus an optional outbound link (e.g. the upload page). */
  body?: string;
  link?: { href: string; text: string };
};

export type IntakeConfig = {
  kind: IntakeKind;
  endpoint: string;
  eyebrow: string;
  heading: string;
  intro: string[];
  fields: IntakeField[];
  submitLabel: string;
  successTitle: string;
  successBody: string;
};

/** Direct upload bucket for portfolio images (named per-client so files stay grouped). */
export const PORTFOLIO_UPLOAD_URL = "https://joephijwegen.fromsmash.com/request/zX-h.edE9u-dd";

const EXPERIENCE_OPTIONS = ["New to photography", "Hobbyist", "Serious amateur", "Professional"];

export const WORKSHOP_INTAKE: IntakeConfig = {
  kind: "workshop",
  endpoint: "/api/workshop-intake",
  eyebrow: "Workshop intake",
  heading: "Tell me a little about you",
  intro: [
    "Thanks for booking — I'm looking forward to it. A few quick questions so I can tailor the day to you.",
    "Only your name and email are needed; answer the rest as much or as little as you like.",
  ],
  fields: [
    { name: "name", type: "text", label: "Full name", required: true, placeholder: "Your name" },
    { name: "email", type: "email", label: "Email", required: true, placeholder: "you@email.com" },
    {
      name: "phone",
      type: "tel",
      label: "Phone / WhatsApp",
      help: "In case I need to reach you on the day. WhatsApp is perfect.",
    },
    { name: "links", type: "text", label: "Instagram or website", placeholder: "@yourhandle or a link" },
    { name: "level", type: "radio", label: "How would you describe your level?", options: EXPERIENCE_OPTIONS },
    {
      name: "gear",
      type: "textarea",
      label: "Camera & gear you'll bring",
      help: "Or just your phone — that's completely fine.",
      rows: 2,
    },
    {
      name: "current",
      type: "textarea",
      label: "How would you describe your photography right now?",
      rows: 3,
    },
    {
      name: "goals",
      type: "textarea",
      label: "What would you like to get out of our time together?",
      rows: 3,
    },
    {
      name: "focus",
      type: "textarea",
      label: "Anything specific you'd like to shoot or focus on?",
      rows: 3,
    },
    {
      name: "availability",
      type: "textarea",
      label: "Dates or days that work for you",
      help: "If we haven't fixed a date yet — I'll confirm a time by email.",
      rows: 2,
    },
    { name: "dietary", type: "text", label: "Dietary needs or accessibility requirements" },
    { name: "anything", type: "textarea", label: "Anything else I should know?", rows: 3 },
  ],
  submitLabel: "Send intake",
  successTitle: "Thank you — that's everything I need for now.",
  successBody: "I've got your details and I'll be in touch by email soon. Looking forward to it.",
};

export const REVIEW_INTAKE: IntakeConfig = {
  kind: "review",
  endpoint: "/api/portfolio-intake",
  eyebrow: "Portfolio review intake",
  heading: "Tell me about your work",
  intro: [
    "Thanks for booking a review. A few questions and your images, so our time together is all about your photography.",
    "Only your name and email are needed; the rest helps me prepare.",
  ],
  fields: [
    { name: "name", type: "text", label: "Full name", required: true, placeholder: "Your name" },
    { name: "email", type: "email", label: "Email", required: true, placeholder: "you@email.com" },
    { name: "links", type: "text", label: "Instagram or website", placeholder: "@yourhandle or a link" },
    {
      name: "about",
      type: "textarea",
      label: "Tell me about your work",
      help: "What kind of photography, and what the series or body of work is.",
      rows: 4,
    },
    { name: "feedback", type: "textarea", label: "What would you like feedback on?", rows: 3 },
    { name: "goals", type: "textarea", label: "Where are you hoping to take this work?", rows: 3 },
    { name: "level", type: "radio", label: "How would you describe your level?", options: EXPERIENCE_OPTIONS },
    {
      name: "upload",
      type: "note",
      label: "Send me your photos",
      body: "Please upload 10–20 images for us to look at together. Name each file YOURNAME_PORTFOLIO_# — for example JANE_PORTFOLIO_1, JANE_PORTFOLIO_2 — so they stay in order.",
      link: { href: PORTFOLIO_UPLOAD_URL, text: "Upload your photos" },
    },
    { name: "availability", type: "textarea", label: "Dates or days that work for you", rows: 2 },
    { name: "anything", type: "textarea", label: "Anything else I should know?", rows: 3 },
  ],
  submitLabel: "Send intake",
  successTitle: "Thank you — got it.",
  successBody: "I've got your details. Don't forget to upload your photos if you haven't yet — I'll be in touch by email soon.",
};

export const INTAKE_CONFIGS: Record<IntakeKind, IntakeConfig> = {
  workshop: WORKSHOP_INTAKE,
  review: REVIEW_INTAKE,
};
