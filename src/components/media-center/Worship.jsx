import Image from "next/image";

const highlights = [
  {
    title: "Midweek Fellowship",
    description: "A look at our weekly gathering and shared meals.",
    src: "/midweek.jpg",
    alt: "Congregation gathered in worship during Midweek Fellowship",
  },
  {
    title: "Prayer Session",
    description: "Deepen your connection through silent communion.",
    src: "/prayer-session.jpg",
    alt: "Members with hands folded during a Prayer Session",
  },
  {
    title: "Community Service",
    description: "How we give back to our local community.",
    src: "/community-service.jpg",
    alt: "Members worshipping together as part of Community Service",
  },
];

export default function Worship() {
  return (
    <section className="bg-white py-16 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        {/* Section Header */}
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-serif text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Worship Highlights
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-500 sm:text-base">
            Explore the heart of our community through these sacred moments of
            reflection, prayer, and joyful fellowship.
          </p>
        </div>

        {/* 3-Column Cards Grid */}
        <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-3">
          {highlights.map((item) => (
            <article key={item.title} className="group">
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-slate-300 bg-slate-100">
                <Image
                  src={item.src}
                  alt={item.alt}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover object-top transition-transform duration-300 group-hover:scale-[1.02]"
                />
              </div>

              <h3 className="mt-4 font-serif text-xl font-bold text-slate-900">
                {item.title}
              </h3>
              <p className="mt-1 text-sm text-slate-500">{item.description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}