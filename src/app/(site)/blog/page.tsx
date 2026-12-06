import Link from "next/link";
import { blogPosts, formatDate } from "@/lib/blog";
import { absoluteUrl, breadcrumbList, pageMetadata } from "@/lib/seo";
import { siteUrl } from "@/lib/env";
import { site } from "@/lib/site";
import { JsonLd } from "@/components/json-ld";
import { PageHero } from "@/components/page-hero";

/**
 * Blog index — the hub every article links from and back to. Ships a Blog
 * schema with the full post list so search engines see the collection as one
 * entity, and a BreadcrumbList for the site hierarchy.
 */
export const metadata = pageMetadata({
  title: "Bag sourcing blog",
  description:
    "Practical buying guides for wholesale and custom-branded bags — MOQ, fabrics, branding methods, artwork specs and production timelines, written by the sourcing team at OEM Bags Factory.",
  path: "/blog",
  ogTitle: "Bag sourcing blog | OEM Bags Factory",
});

export default function BlogIndexPage() {
  return (
    <>
      <JsonLd
        data={breadcrumbList([
          { name: "Home", path: "/" },
          { name: "Blog", path: "/blog" },
        ])}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Blog",
          name: `${site.name} — bag sourcing blog`,
          url: absoluteUrl("/blog"),
          description: site.description,
          publisher: {
            "@type": "Organization",
            name: site.name,
            url: siteUrl,
          },
          blogPost: blogPosts.map((post) => ({
            "@type": "BlogPosting",
            headline: post.title,
            url: absoluteUrl(`/blog/${post.slug}`),
            datePublished: post.publishedAt,
            dateModified: post.updatedAt,
            image: absoluteUrl(post.image),
          })),
        }}
      />

      <PageHero
        eyebrow="Blog"
        title="Bag sourcing guides"
        lead="Buying guides written by the sourcing team — MOQ, fabric weights, branding methods, artwork specs and production timelines, all with the same numbers you will find on our FAQ and quote pages."
      />

      <section className="section">
        <div className="container-page">
          <div className="grid gap-8 md:grid-cols-2">
            {blogPosts.map((post) => (
              <article
                key={post.slug}
                className="group flex flex-col overflow-hidden rounded-xl border border-line bg-white"
              >
                <Link
                  href={`/blog/${post.slug}`}
                  className="relative block aspect-[16/9] overflow-hidden bg-surface-alt"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={post.image}
                    alt={post.imageAlt}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    loading="lazy"
                  />
                </Link>
                <div className="flex flex-1 flex-col p-6">
                  <div className="flex items-center gap-3 text-xs text-muted">
                    <span className="rounded-full bg-brand-light px-3 py-1 font-medium text-brand">
                      {post.category}
                    </span>
                    <time dateTime={post.publishedAt}>
                      {formatDate(post.publishedAt)}
                    </time>
                    <span>{post.readingMinutes} min read</span>
                  </div>
                  <h2 className="mt-3 text-lg font-bold leading-snug text-ink">
                    <Link
                      href={`/blog/${post.slug}`}
                      className="transition-colors hover:text-brand"
                    >
                      {post.title}
                    </Link>
                  </h2>
                  <p className="mt-3 flex-1 text-sm leading-relaxed text-muted">
                    {post.excerpt}
                  </p>
                  <Link
                    href={`/blog/${post.slug}`}
                    className="mt-4 text-sm font-semibold text-brand"
                  >
                    Read the guide →
                  </Link>
                </div>
              </article>
            ))}
          </div>

          <div className="mx-auto mt-12 max-w-3xl rounded-xl border border-line bg-surface-alt p-6 text-center md:p-8">
            <p className="text-base font-semibold text-ink">
              Planning a custom bag order?
            </p>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Send your quantity, artwork and target date — we reply with
              material options, MOQ and an indicative price within one working
              day.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link href="/inquiry" className="btn btn-primary">
                Get a quote in 24 hours
              </Link>
              <Link href="/products" className="btn btn-outline">
                Browse catalogue
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
