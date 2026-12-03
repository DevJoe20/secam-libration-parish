"use client";

import { useState } from "react";
import Image from "next/image";

const PRAYER_REQUESTS = [
  {
    id: "healing",
    title: "Prayer for Healing",
    description:
      "Pray for a family in need of strength and guidance through a difficult season.",
    imageSrc: "/images/prayer-healing.jpg",
    imageAlt: "Group of people with hands folded in prayer",
  },
  {
    id: "peace",
    title: "Prayer for Peace",
    description:
      "Pray for the peace of our community and for the nations to be at peace.",
    imageSrc: "/images/prayer-peace.jpg",
    imageAlt: "Congregation kneeling together in quiet prayer",
  },
  {
    id: "growth",
    title: "Prayer for Growth",
    description:
      "Pray for the young adult leaders to find their calling and purpose in ministry.",
    imageSrc: "/images/prayer-growth.jpg",
    imageAlt: "Young woman gently holding soil with a sprouting seedling",
  },
];

export default function PrayerRequest({ items = PRAYER_REQUESTS, onPray }) {
  const [prayedIds, setPrayedIds] = useState({});

  const handlePrayClick = (item) => {
    setPrayedIds((prev) => ({
      ...prev,
      [item.id]: !prev[item.id],
    }));

    if (onPray) {
      onPray(item);
    }
  };

  return (
    <section
      aria-labelledby="prayer-requests-heading"
      className="w-full bg-[#faf9f6] px-6 py-14 sm:px-10 md:px-16"
    >
      <div className="mx-auto max-w-6xl">
        <h2
          id="prayer-requests-heading"
          className="text-center font-serif text-3xl font-bold tracking-tight text-[#1e293b] sm:text-4xl md:text-[42px]"
        >
          Prayer Requests
        </h2>

        <div className="mt-10 grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-3 lg:gap-12">
          {items.map((item) => {
            const hasPrayed = Boolean(prayedIds[item.id]);

            return (
              <article key={item.id} className="flex flex-col">
                <div className="relative aspect-[4/3.6] w-full overflow-hidden rounded-3xl border border-[#1e293b]/15 bg-[#eae6df]">
                  <Image
                    src={item.imageSrc}
                    alt={item.imageAlt}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover"
                  />
                </div>

                <h3 className="mt-5 font-serif text-xl font-bold text-[#1e293b]">
                  {item.title}
                </h3>

                <p className="mt-2 flex-1 font-sans text-sm leading-relaxed text-[#475569]">
                  {item.description}
                </p>

                <button
                  type="button"
                  onClick={() => handlePrayClick(item)}
                  aria-pressed={hasPrayed}
                  className={`mt-5 w-full rounded-full px-6 py-2.5 font-sans text-sm font-medium text-white shadow-sm transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8c6d32] ${
                    hasPrayed
                      ? "bg-[#5f6f52] hover:bg-[#4f5d44]"
                      : "bg-[#8c6d32] hover:bg-[#765b28]"
                  }`}
                >
                  {hasPrayed ? "Prayed ✓" : "Pray"}
                </button>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}