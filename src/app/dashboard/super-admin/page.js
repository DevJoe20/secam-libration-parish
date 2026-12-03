import React from 'react';
import { Playfair_Display, Inter } from 'next/font/google';

const playfair = Playfair_Display({
  subsets: ['latin'],
  weight: ['600', '700'],
  variable: '--font-serif',
});

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-sans',
});

const stats = [
  {
    title: 'Total Members',
    value: '12,500',
    subtext: '4.2% this month (sample data)',
    trend: 'up',
  },
  {
    title: 'Total Administrators',
    value: '8',
    subtext: '1 new this month (sample data)',
    trend: 'up',
  },
  {
    title: 'Total Departments',
    value: '15',
    subtext: 'No change (sample data)',
    trend: 'neutral',
  },
  {
    title: 'Total Visitors',
    value: '340',
    subtext: '2.1% this month (sample data)',
    trend: 'down',
  },
  {
    title: 'Upcoming Events',
    value: '6',
    subtext: 'Next: Annual Worship & Thanksgiving Service (sample data)',
    trend: 'neutral',
  },
  {
    title: 'Overall Attendance',
    value: '87%',
    subtext: '3.5% vs last month (sample data)',
    trend: 'up',
  },
  {
    title: 'Financial Overview',
    value: 'Demo',
    subtext: 'Income summary pending real records (demo data)',
    trend: 'neutral',
  },
  {
    title: 'Recent Activities',
    value: '24',
    subtext: '6 today (sample data)',
    trend: 'up',
  },
];

const highlights = [
  {
    title: 'Weekly Morning Service & Fellowship',
    date: 'May 2026',
  },
  {
    title: 'Community Outreach & Prayer Meeting',
    date: 'May 2026',
  },
  {
    title: 'Annual Worship & Thanksgiving Service',
    date: 'May 2026',
  },
];

export default function Dashboard() {
  return (
    <div
      className={`${playfair.variable} ${inter.variable} min-h-screen bg-[#F5F5F5] px-6 py-10 font-sans text-[#1E293B] sm:px-12`}
    >
      <div className="mx-auto max-w-6xl">
        {/* Main Header */}
        <h1 className="mb-8 font-serif text-4xl font-bold tracking-tight text-[#1E293B] sm:text-[42px]">
          Dashboard Overview
        </h1>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat, index) => (
            <div
              key={index}
              className="flex flex-col justify-between rounded-2xl bg-white p-6 shadow-[0_4px_20px_rgba(0,0,0,0.03)] transition-shadow hover:shadow-[0_6px_24px_rgba(0,0,0,0.06)]"
            >
              <div>
                <h2 className="font-serif text-[17px] font-bold text-[#1E293B]">
                  {stat.title}
                </h2>
                <p className="mt-3 font-serif text-3xl font-bold text-[#A67C37]">
                  {stat.value}
                </p>
              </div>

              <div className="mt-3 text-xs leading-relaxed">
                {stat.trend === 'up' && (
                  <p className="font-medium text-[#16A34A]">
                    <span className="mr-1 text-[10px]">▲</span>
                    {stat.subtext}
                  </p>
                )}
                {stat.trend === 'down' && (
                  <p className="font-medium text-[#DC2626]">
                    <span className="mr-1 text-[10px]">▼</span>
                    {stat.subtext}
                  </p>
                )}
                {stat.trend === 'neutral' && (
                  <p className="text-[#64748B]">{stat.subtext}</p>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Recent Ministry Highlights Section */}
        <div className="mt-12 max-w-5xl">
          <h2 className="mb-5 font-serif text-2xl font-bold text-[#1E293B]">
            Recent Ministry Highlights
          </h2>

          <ul className="divide-y divide-gray-200/80 border-b border-gray-200/80">
            {highlights.map((item, index) => (
              <li
                key={index}
                className="flex items-center justify-between py-3.5 text-sm"
              >
                <span className="font-medium text-[#334155]">{item.title}</span>
                <span className="text-xs text-[#64748B]">{item.date}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}