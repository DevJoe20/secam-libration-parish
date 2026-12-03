import Image from "next/image";
import Link from "next/link";

export default function ShareTestimonies({
  imageSrc = "/images/sanctuary-pews.jpg",
  imageAlt = "Sunlit church sanctuary with wooden pews",
  submitHref = "/submit-testimony",
  onSubmitClick,
}) {
  return (
    <section
      aria-labelledby="share-testimony-heading"
      className="w-full bg-[#faf9f6] px-6 py-14 sm:px-10 md:px-16"
    >
      <div className="mx-auto flex max-w-4xl flex-col items-center text-center">
        <h2
          id="share-testimony-heading"
          className="font-serif text-3xl font-bold tracking-tight text-[#1e293b] sm:text-4xl md:text-[42px]"
        >
          Share Your Testimony
        </h2>

        <p className="mt-3.5 max-w-lg font-sans text-sm leading-relaxed text-[#475569] sm:text-base">
          Your story of faith and transformation is a gift to our community.
          Please share your experience with the ministry.
        </p>

        <div className="relative mt-8 aspect-[16/10] w-full max-w-3xl overflow-hidden rounded-3xl shadow-sm">
          <Image
            src={imageSrc}
            alt={imageAlt}
            fill
            sizes="(max-width: 768px) 100vw, 768px"
            className="object-cover"
          />
        </div>

        <div className="mt-8">
          {onSubmitClick ? (
            <button
              type="button"
              onClick={onSubmitClick}
              className="rounded-full bg-[#8c6d32] px-8 py-3 font-sans text-sm font-medium text-white shadow-sm transition hover:bg-[#765b28] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8c6d32]"
            >
              Submit Testimony
            </button>
          ) : (
            <Link
              href={submitHref}
              className="inline-block rounded-full bg-[#8c6d32] px-8 py-3 font-sans text-sm font-medium text-white shadow-sm transition hover:bg-[#765b28] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8c6d32]"
            >
              Submit Testimony
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}