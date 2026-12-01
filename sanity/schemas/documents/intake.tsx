import { defineField, defineType } from "sanity";

/**
 * A post-booking intake from the workshop or portfolio-review form. Created by the `/api/*-intake`
 * routes — the captured fields are read-only; only "Handled" is editable so Joep can tick it off once
 * he's prepped / replied. Delivery is still by email; this is the Studio record.
 */
export const intake = defineType({
  name: "intake",
  type: "document",
  title: "Intake",
  icon: () => <>📝</>,
  fields: [
    defineField({
      name: "kind",
      type: "string",
      title: "Type",
      readOnly: true,
      options: {
        list: [
          { title: "Workshop", value: "workshop" },
          { title: "Portfolio review", value: "review" },
        ],
      },
    }),
    defineField({ name: "name", type: "string", title: "Name", readOnly: true }),
    defineField({ name: "email", type: "string", title: "Email", readOnly: true }),
    defineField({ name: "details", type: "text", rows: 14, title: "Answers", readOnly: true }),
    defineField({ name: "receivedAt", type: "datetime", title: "Received", readOnly: true }),
    defineField({
      name: "handled",
      type: "boolean",
      title: "Handled",
      description: "Tick once you've prepped or replied. Remember to Publish to save it.",
      initialValue: false,
    }),
  ],
  orderings: [{ title: "Newest first", name: "newest", by: [{ field: "receivedAt", direction: "desc" }] }],
  preview: {
    select: { kind: "kind", name: "name", email: "email", handled: "handled", receivedAt: "receivedAt" },
    prepare: ({ kind, name, email, handled, receivedAt }) => {
      const label = kind === "review" ? "Portfolio review" : "Workshop";
      const when = receivedAt ? new Date(receivedAt).toLocaleDateString() : "";
      return {
        title: `${handled ? "✓ " : ""}${name || email || "Intake"}`,
        subtitle: [label, email, when].filter(Boolean).join(" · "),
      };
    },
  },
});
