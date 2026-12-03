export default function ContactUs({
  heading = "Connect with Our Ministry",
  subtitle = "We are here to serve, guide, and grow alongside you in the journey of faith.",
  location = "123 Eagle Valley Rd, Libration, South Africa",
  email = "hello@secamlibration.org",
  phone = "+27 12 345 6789",
  serviceHours = "Sunday Worship: 10:00 AM",
}) {
  return (
    <section
      aria-labelledby="connect-ministry-heading"
      className="w-full bg-[#faf9f6] px-6 py-12 sm:px-10 md:px-16"
    >
      <div className="mx-auto max-w-6xl rounded-3xl border border-[#1e293b]/50 bg-white px-7 py-10 sm:px-12 sm:py-12 md:px-14">
        <div className="max-w-lg">
          <h2
            id="connect-ministry-heading"
            className="font-serif text-3xl font-bold tracking-tight text-[#1e293b] sm:text-4xl md:text-[42px]"
          >
            {heading}
          </h2>

          <p className="mt-3 font-sans text-sm leading-relaxed text-[#475569] sm:text-base">
            {subtitle}
          </p>
        </div>

        <dl className="mt-10 grid grid-cols-1 gap-x-12 gap-y-8 sm:grid-cols-2">
          <div>
            <dt className="font-serif text-xs font-bold uppercase tracking-wider text-[#8c6d32]">
              Our Location
            </dt>
            <dd className="mt-1.5 max-w-sm font-serif text-xl font-bold leading-snug text-[#1e293b] sm:text-2xl">
              {location}
            </dd>
          </div>

          <div>
            <dt className="font-serif text-xs font-bold uppercase tracking-wider text-[#8c6d32]">
              Get In Touch
            </dt>
            <dd className="mt-1.5 font-serif text-xl font-bold leading-snug text-[#1e293b] sm:text-2xl">
              <a
                href={`mailto:${email}`}
                className="break-all transition hover:text-[#8c6d32]"
              >
                {email}
              </a>
            </dd>
          </div>

          <div>
            <dt className="font-serif text-xs font-bold uppercase tracking-wider text-[#8c6d32]">
              Direct Line
            </dt>
            <dd className="mt-1.5 font-serif text-xl font-bold leading-snug text-[#1e293b] sm:text-2xl">
              <a
                href={`tel:${phone.replace(/\s+/g, "")}`}
                className="transition hover:text-[#8c6d32]"
              >
                {phone}
              </a>
            </dd>
          </div>

          <div>
            <dt className="font-serif text-xs font-bold uppercase tracking-wider text-[#8c6d32]">
              Service Hours
            </dt>
            <dd className="mt-1.5 font-serif text-xl font-bold leading-snug text-[#1e293b] sm:text-2xl">
              {serviceHours}
            </dd>
          </div>
        </dl>
      </div>
    </section>
  );
}