import Image from "next/image";
import Link from "next/link";

const GIVING_METHODS = [
  {
    id: "online",
    title: "Online Giving",
    description:
      "Contribute securely through our secure online portal with real-time confirmation and instant receipts.",
    iconSrc: "/images/icon-online-giving.png",
    iconAlt: "Gift box icon",
    buttonLabel: "Donate Now",
    href: "/give/online",
    variant: "primary",
  },
  {
    id: "bank",
    title: "Bank Transfer",
    description:
      "Direct your contributions to our designated account for church maintenance and community outreach.",
    iconSrc: "/images/icon-bank-transfer.png",
    iconAlt: "Bank vault icon",
    buttonLabel: "View Account",
    href: "#bank-details",
    variant: "outline",
  },
  {
    id: "in-person",
    title: "In-Person",
    description:
      "Join us during our weekly services to contribute in person and be part of our communal worship.",
    iconSrc: "/images/icon-in-person.png",
    iconAlt: "Church sanctuary entrance icon",
    buttonLabel: "Service Hours",
    href: "/services",
    variant: "primary",
  },
];

export default function WaysToGive({ methods = GIVING_METHODS, onAction }) {
  return (
    <section
      aria-labelledby="ways-to-give-heading"
      className="w-full bg-[#faf9f6] px-6 py-14 sm:px-10 md:px-16"
    >
      <div className="mx-auto max-w-6xl">
        <div className="mx-auto max-w-xl text-center">
          <h2
            id="ways-to-give-heading"
            className="font-serif text-3xl font-bold tracking-tight text-[#1e293b] sm:text-4xl md:text-[42px]"
          >
            Ways to Give
          </h2>

          <p className="mt-3.5 font-sans text-sm leading-relaxed text-[#475569] sm:text-base">
            Your generosity empowers our ministry to soar. We provide multiple
            convenient channels for your contributions, whether digital or
            in-person.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-3">
          {methods.map((method) => {
            const buttonClasses =
              method.variant === "outline"
                ? "border border-[#8c6d32] bg-transparent text-[#8c6d32] hover:bg-[#8c6d32]/10"
                : "bg-[#8c6d32] text-white shadow-sm hover:bg-[#765b28]";

            return (
              <article
                key={method.id}
                className="flex flex-col rounded-3xl border border-[#1e293b]/40 bg-white px-7 py-8"
              >
                <div className="relative h-12 w-12 overflow-hidden rounded-md">
                  <Image
                    src={method.iconSrc}
                    alt={method.iconAlt}
                    fill
                    sizes="48px"
                    className="object-contain"
                  />
                </div>

                <h3 className="mt-6 font-serif text-2xl font-bold text-[#1e293b]">
                  {method.title}
                </h3>

                <p className="mt-3 flex-1 font-sans text-xs leading-relaxed text-[#475569] sm:text-sm">
                  {method.description}
                </p>

                <div className="mt-7">
                  {onAction ? (
                    <button
                      type="button"
                      onClick={() => onAction(method)}
                      className={`w-full rounded-full px-6 py-2.5 font-sans text-xs font-medium transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8c6d32] sm:text-sm ${buttonClasses}`}
                    >
                      {method.buttonLabel}
                    </button>
                  ) : (
                    <Link
                      href={method.href}
                      className={`block w-full rounded-full px-6 py-2.5 text-center font-sans text-xs font-medium transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8c6d32] sm:text-sm ${buttonClasses}`}
                    >
                      {method.buttonLabel}
                    </Link>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}