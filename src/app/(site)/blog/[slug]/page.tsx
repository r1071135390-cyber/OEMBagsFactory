import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import {
  blogPostBySlug,
  blogPosts,
  formatDate,
  headingId,
  type BlogBlock,
} from "@/lib/blog";
import { absoluteUrl, breadcrumbList, ogImage } from "@/lib/seo";
import { siteUrl } from "@/lib/env";
import { site } from "@/lib/site";
import { JsonLd } from "@/components/json-ld";

/**
 * Article page. Every post ships three structured-data entities —
 * BreadcrumbList for the site hierarchy, BlogPosting for the article itself
 * and FAQPage when the post closes with questions — and a complete Open
 * Graph `article` card, because Next replaces the whole `openGraph` block
 * when a page declares one.
 */
export async function generateStaticParams() {
  return blogPosts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/blog/[slug]">) {
  const { slug } = await params;
  const post = blogPostBySlug[slug];
  if (!post) return { title: "Article not found" };

  const title = post.metaTitle;
  const description = post.metaDescription;
  const url = `/blog/${post.slug}`;
  const socialTitle = `${post.title} | ${site.name}`;
  const image = post.image || ogImage;

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      siteName: site.name,
      title: socialTitle,
      description,
      url,
      publishedTime: post.publishedAt,
      modifiedTime: post.updatedAt,
      images: [{ url: image, alt: post.imageAlt }],
    },
  };
}

export default async function BlogPostPage({
  params,
}: PageProps<"/blog/[slug]">) {
  const { slug } = await params;
  const post = blogPostBySlug[slug];
  if (!post) notFound();

  const sections = post.blocks.filter(
    (block): block is Extract<BlogBlock, { type: "h2" }> =>
      block.type === "h2",
  );

  return (
    <>
      <JsonLd
        data={breadcrumbList([
          { name: "Home", path: "/" },
          { name: "Blog", path: "/blog" },
          { name: post.title, path: `/blog/${post.slug}` },
        ])}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BlogPosting",
          headline: post.title,
          description: post.excerpt,
          image: [absoluteUrl(post.image)],
          datePublished: post.publishedAt,
          dateModified: post.updatedAt,
          author: { "@type": "Organization", name: site.name },
          publisher: {
            "@type": "Organization",
            name: site.name,
            url: siteUrl,
          },
          mainEntityOfPage: {
            "@type": "WebPage",
            "@id": absoluteUrl(`/blog/${post.slug}`),
          },
          inLanguage: "en",
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: post.faqs.map((faq) => ({
            "@type": "Question",
            name: faq.question,
            acceptedAnswer: { "@type": "Answer", text: faq.answer },
          })),
        }}
      />

      <article className="border-b border-line bg-brand-light">
        <div className="container-page py-12 md:py-16">
          <nav aria-label="Breadcrumb" className="text-xs text-muted">
            <Link href="/" className="hover:text-brand">
              Home
            </Link>
            <span aria-hidden="true"> / </span>
            <Link href="/blog" className="hover:text-brand">
              Blog
            </Link>
          </nav>
          <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-muted">
            <span className="rounded-full bg-white px-3 py-1 font-medium text-brand">
              {post.category}
            </span>
            <time dateTime={post.publishedAt}>
              Published {formatDate(post.publishedAt)}
            </time>
            <span>Updated {formatDate(post.updatedAt)}</span>
            <span>{post.readingMinutes} min read</span>
          </div>
          <h1 className="mt-4 max-w-3xl text-3xl font-bold leading-tight tracking-tight text-ink md:text-4xl">
            {post.title}
          </h1>
          <p className="mt-4 max-w-3xl text-base leading-relaxed text-muted">
            {post.excerpt}
          </p>
        </div>
      </article>

      <section className="section">
        <div className="container-page">
          <div className="mx-auto max-w-3xl">
            <figure className="overflow-hidden rounded-xl border border-line bg-white">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={post.image}
                alt={post.imageAlt}
                className="aspect-[16/9] w-full object-cover"
                loading="eager"
              />
            </figure>

            {sections.length > 1 && (
              <nav
                aria-label="On this page"
                className="mt-8 rounded-xl border border-line bg-surface-alt p-5 text-sm"
              >
                <p className="font-semibold text-ink">On this page</p>
                <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                  {sections.map((section) => (
                    <li key={section.text}>
                      <a
                        href={`#${headingId(section.text)}`}
                        className="text-muted underline-offset-2 hover:text-brand hover:underline"
                      >
                        {section.text}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            )}

            <div className="mt-10 space-y-6">
              {post.blocks.map((block, index) => (
                <BlogBlockView key={index} block={block} />
              ))}
            </div>

            {post.faqs.length > 0 && (
              <div className="mt-12">
                <h2 className="text-2xl font-bold tracking-tight text-ink">
                  Frequently asked questions
                </h2>
                <div className="mt-6 divide-y divide-line overflow-hidden rounded-xl border border-line bg-white">
                  {post.faqs.map((faq) => (
                    <div key={faq.question} className="px-6 py-5">
                      <h3 className="text-base font-semibold text-ink">
                        {faq.question}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-muted">
                        {faq.answer}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-12 rounded-xl border border-line bg-surface-alt p-6 text-center md:p-8">
              <p className="text-base font-semibold text-ink">
                Order custom canvas tote bags with your logo
              </p>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                Send quantity, artwork and target date — MOQ from 100 pcs,
                samples in 7–10 days, production in 25–35 days.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <Link href="/inquiry" className="btn btn-primary">
                  Get a quote in 24 hours
                </Link>
                <Link
                  href="/products/category/canvas-tote-bags"
                  className="btn btn-outline"
                >
                  Canvas tote range
                </Link>
              </div>
            </div>

            <div className="mt-8 text-sm">
              <Link href="/blog" className="font-semibold text-brand">
                ← Back to all articles
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

function BlogBlockView({ block }: { block: BlogBlock }) {
  switch (block.type) {
    case "h2":
      return (
        <h2
          id={headingId(block.text)}
          className="scroll-mt-24 pt-2 text-2xl font-bold tracking-tight text-ink"
        >
          {block.text}
        </h2>
      );
    case "h3":
      return (
        <h3
          id={headingId(block.text)}
          className="scroll-mt-24 text-lg font-semibold text-ink"
        >
          {block.text}
        </h3>
      );
    case "p":
      return (
        <p className="text-[15px] leading-relaxed text-muted">
          {renderInline(block.text)}
        </p>
      );
    case "ul":
      return (
        <ul className="space-y-2.5 pl-1">
          {block.items.map((item) => (
            <li
              key={item}
              className="flex gap-3 text-[15px] leading-relaxed text-muted"
            >
              <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand" />
              <span>{renderInline(item)}</span>
            </li>
          ))}
        </ul>
      );
    case "image":
      return (
        <figure className="overflow-hidden rounded-xl border border-line bg-white">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={block.src}
            alt={block.alt}
            className="aspect-[4/3] w-full object-cover"
            loading="lazy"
          />
          {block.caption && (
            <figcaption className="border-t border-line px-4 py-3 text-xs leading-relaxed text-muted">
              {block.caption}
            </figcaption>
          )}
        </figure>
      );
    case "table":
      return (
        <div className="overflow-x-auto rounded-xl border border-line bg-white">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-line bg-surface-alt text-left">
                {block.head.map((cell) => (
                  <th
                    key={cell}
                    className="whitespace-nowrap px-4 py-3 font-semibold text-ink"
                  >
                    {cell}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row, rowIndex) => (
                <tr key={rowIndex} className="border-b border-line last:border-b-0">
                  {row.map((cell, cellIndex) => (
                    <td
                      key={cellIndex}
                      className="px-4 py-3 align-top leading-relaxed text-muted"
                    >
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
  }
}

/**
 * Renders `[label](/path)` links inside paragraph and list text. Only
 * internal hrefs are accepted, so the content layer can never inject an
 * external or scripted URL.
 */
function renderInline(text: string): ReactNode[] {
  return text
    .split(/(\[[^\]]+\]\(\/[^)]*\))/g)
    .map((part, index) => {
      const match = part.match(/^\[([^\]]+)\]\((\/[^)]*)\)$/);
      if (!match) return part;
      return (
        <Link
          key={index}
          href={match[2]}
          className="font-medium text-brand underline underline-offset-2"
        >
          {match[1]}
        </Link>
      );
    });
}

