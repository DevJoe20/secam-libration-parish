import Image from "next/image";

const events = [
  {
    id: "youth-and-faith",
    title: "Youth and Faith",
    src: "/youth-and-faith.jpg",
    alt: "Youth and faith gathering",
    heightClass: "h-56 sm:h-60",
  },
  {
    id: "church-youth-group",
    title: "Church Youth Group",
    src: "/church-youth-group.jpg",
    alt: "Church youth group moment",
    heightClass: "h-[29.5rem] sm:h-[31.5rem]",
  },
  {
    id: "sacred-art",
    title: "Sacred Art",
    src: "/sacred-art.jpg",
    alt: "Sacred art display",
    heightClass: "h-56 sm:h-60",
  },
  {
    id: "church-art-and-decor",
    title: "Church Art and Decor",
    src: "/Faith.jpg",
    alt: "Church art and decor",
    heightClass: "h-[29.5rem] sm:h-[31.5rem]",
  },
  {
    id: "community-outreach",
    title: "Community Outreach",
    src: "/community-outreach.jpg",
    alt: "Community outreach event",
    heightClass: "h-72 sm:h-80",
  },
  {
    id: "church-outreach-event",
    title: "Church Outreach Event",
    src: "/church-outreach-event.jpg",
    alt: "Church outreach gathering",
    heightClass: "h-72 sm:h-80",
  },
];

export default function RecentEvent() {
  const [col1Top, col2Tall, col3Top, col4Tall, col1Bottom, col3Bottom] = events;

  return (
    <section className="w-full bg-[#faf9f7] px-4 py-16 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <div className="mx-auto mb-12 max-w-xl text-center">
          <h2 className="font-serif text-4xl font-bold tracking-tight text-zinc-900 sm:text-5xl">
            Recent Events
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-zinc-600 sm:text-base">
            A collection of moments from our recent gatherings, worship services,
            and community outreach programs.
          </p>
        </div>

        {/* Staggered 4-Column Grid */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 lg:items-start">
          {/* Column 1: Short top + Taller bottom */}
          <div className="flex flex-col gap-5">
            <EventCard event={col1Top} />
            <EventCard event={col1Bottom} />
          </div>

          {/* Column 2: Tall card */}
          <div>
            <EventCard event={col2Tall} />
          </div>

          {/* Column 3: Short top + Taller bottom */}
          <div className="flex flex-col gap-5">
            <EventCard event={col3Top} />
            <EventCard event={col3Bottom} />
          </div>

          {/* Column 4: Tall card */}
          <div>
            <EventCard event={col4Tall} />
          </div>
        </div>
      </div>
    </section>
  );
}

function EventCard({ event }) {
  return (
    <div
      className={`group relative w-full overflow-hidden rounded-[1.75rem] border border-zinc-300/90 bg-white ${event.heightClass}`}
    >
      <Image
        src={event.src}
        alt={event.alt}
        fill
        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
        className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
      />
    </div>
  );
}