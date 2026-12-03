export default function WhyWeGive({
  heading = "Why We Give",
  description = "Your contributions empower our ministry to reach more souls, support our community outreach, and ensure our spiritual growth continues to soar. Every gift is a vital bridge to our shared mission of faith and service.",
}) {
  return (
    <section
      aria-labelledby="why-we-give-heading"
      className="w-full bg-[#8c6d32] px-6 py-16 text-center text-white sm:px-10 sm:py-20 md:px-16"
    >
      <div className="mx-auto max-w-2xl">
        <h2
          id="why-we-give-heading"
          className="font-serif text-3xl font-bold tracking-tight text-white sm:text-4xl md:text-[42px]"
        >
          {heading}
        </h2>

        <p className="mt-5 font-sans text-sm leading-relaxed text-white/95 sm:text-base">
          {description}
        </p>
      </div>
    </section>
  );
}