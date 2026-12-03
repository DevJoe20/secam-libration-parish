const TESTIMONIES = [
  {
    id: 1,
    quote:
      "The sanctuary here is more than a place of worship; it is a community that lifts my spirit and strengthens my soul every single day.",
    author: "Sarah Thompson",
    role: "Member",
  },
  {
    id: 2,
    quote:
      "The leadership team at Soaring Eagle has transformed our ministry into a vibrant hub of faith and service. I feel truly inspired.",
    author: "Michael Jenkins",
    role: "Pastor",
  },
  {
    id: 3,
    quote:
      "This church is my home away from home. The warmth of the community and the strength of the fellowship are truly unparalleled.",
    author: "Elena Rodriguez",
    role: "Congregant",
  },
];

export default function Testimonies({ items = TESTIMONIES }) {
  return (
    <section
      aria-labelledby="voices-of-faith-heading"
      className="w-full bg-[#faf9f6] px-6 py-12 sm:px-10 md:px-16"
    >
      <div className="mx-auto max-w-5xl">
        <h2
          id="voices-of-faith-heading"
          className="mb-8 font-serif text-3xl font-bold tracking-tight text-[#1e293b] sm:text-4xl"
        >
          Voices of Faith
        </h2>

        <div className="divide-y divide-[#9a7b4f]/50 border-t border-[#9a7b4f]/50">
          {items.map((item) => (
            <article key={item.id} className="py-6 sm:py-7">
              <blockquote className="font-serif text-lg font-bold leading-snug text-[#1e293b] sm:text-xl md:text-[21px]">
                &ldquo;{item.quote}&rdquo;
              </blockquote>
              <p className="mt-2.5 font-sans text-xs text-[#475569] sm:text-sm">
                &mdash; {item.author}, {item.role}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}