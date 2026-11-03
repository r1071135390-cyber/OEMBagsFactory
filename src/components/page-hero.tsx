import Link from "next/link";

export function PageHero({
  eyebrow,
  title,
  lead,
  image,
}: {
  eyebrow: string;
  title: string;
  lead: string;
  image?: string;
}) {
  return (
    <section className="border-b border-line bg-brand-light">
      <div className="container-page grid items-center gap-10 py-14 md:grid-cols-2 md:py-20">
        <div>
          <p className="section-eyebrow">{eyebrow}</p>
          <h1 className="mt-3 text-3xl font-bold leading-tight tracking-tight text-ink md:text-4xl">
            {title}
          </h1>
          <p className="mt-4 text-base leading-relaxed text-muted">{lead}</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/inquiry" className="btn btn-primary">
              Request a quote
            </Link>
            <Link href="/products" className="btn btn-outline">
              Browse catalogue
            </Link>
          </div>
        </div>

        {image && (
          <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-line bg-white">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={image}
              alt=""
              className="h-full w-full object-cover"
              loading="eager"
            />
          </div>
        )}
      </div>
    </section>
  );
}
