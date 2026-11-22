/**
 * Renders a JSON-LD graph into a `<script type="application/ld+json">` tag.
 *
 * Every structured-data payload on the site goes through this component so
 * the escaping rules live in one place.
 */
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}
