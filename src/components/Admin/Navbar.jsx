"use client";

import React, { useState, useRef, useEffect } from "react";
import { Bell, Search, ChevronDown, CheckCircle2, User, Shield, LogOut } from "lucide-react";

const INITIAL_NOTIFICATIONS = [
  {
    id: 1,
    title: "New First-Time Visitor Logged",
    desc: "Daniel & Sarah Okafor checked in at Main Auditorium.",
    time: "12m ago",
    unread: true,
    targetTab: "visitors",
  },
  {
    id: 2,
    title: "Urgent Prayer Request",
    desc: "Submitted by Sister Grace M. for family healing.",
    time: "45m ago",
    unread: true,
    targetTab: "prayers",
  },
  {
    id: 3,
    title: "Sunday Tithes & Offering Reconciled",
    desc: "Batch #2026-48 verified by Finance Admin.",
    time: "2h ago",
    unread: false,
    targetTab: "finance",
  },
];

export default function Navbar({
  activeSectionTitle,
  activeGroupTitle,
  searchQuery,
  setSearchQuery,
  onNavigate,
  onLogoutClick,
}) {
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const navRef = useRef(null);
  const unreadCount = notifications.filter((n) => n.unread).length;

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (navRef.current && !navRef.current.contains(e.target)) {
        setNotifOpen(false);
        setProfileOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const markAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
  };

  return (
    <header
      ref={navRef}
      className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200 bg-white/95 backdrop-blur px-6"
    >
      {/* Left: Breadcrumbs */}
      <div className="flex flex-col">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          {activeGroupTitle}
        </span>
        <h1 className="text-lg font-bold text-slate-900 leading-tight">
          {activeSectionTitle}
        </h1>
      </div>

      {/* Right: Search, Notification Icon & Profile Icon */}
      <div className="flex items-center gap-4">
        <div className="relative hidden md:block">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search members, logs, events..."
            className="w-64 rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-3 py-1.5 text-sm text-slate-700 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none"
          />
        </div>

        {/* Notification Icon & Dropdown */}
        <div className="relative">
          <button
            onClick={() => {
              setNotifOpen((prev) => !prev);
              setProfileOpen(false);
            }}
            aria-label="Notifications"
            className="relative flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition"
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-rose-600 text-[10px] font-bold text-white">
                {unreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 rounded-xl border border-slate-200 bg-white shadow-xl overflow-hidden z-50">
              <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                <span className="text-sm font-bold text-slate-900">
                  Notifications
                </span>
                {unreadCount > 0 && (
                  <button
                    onClick={markAllRead}
                    className="flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-700"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" /> Mark all read
                  </button>
                )}
              </div>
              <div className="divide-y divide-slate-100 max-h-72 overflow-y-auto">
                {notifications.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => {
                      setNotifications((prev) =>
                        prev.map((n) =>
                          n.id === item.id ? { ...n, unread: false } : n
                        )
                      );
                      onNavigate(item.targetTab);
                      setNotifOpen(false);
                    }}
                    className={`w-full text-left px-4 py-3 hover:bg-slate-50 transition ${
                      item.unread ? "bg-indigo-50/40" : ""
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-xs font-semibold text-slate-900">
                        {item.title}
                      </p>
                      <span className="text-[11px] text-slate-400 shrink-0">
                        {item.time}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-500">{item.desc}</p>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Profile Icon & Dropdown */}
        <div className="relative">
          <button
            onClick={() => {
              setProfileOpen((prev) => !prev);
              setNotifOpen(false);
            }}
            className="flex items-center gap-2.5 rounded-full border border-slate-200 bg-slate-50 pl-1.5 pr-3 py-1 hover:bg-slate-100 transition"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-600 text-xs font-bold text-white">
              SA
            </div>
            <div className="hidden sm:block text-left">
              <p className="text-xs font-semibold text-slate-900 leading-none">
                Pastor Emmanuel
              </p>
              <p className="text-[10px] text-slate-500 mt-0.5">Super Admin</p>
            </div>
            <ChevronDown className="w-4 h-4 text-slate-400" />
          </button>

          {profileOpen && (
            <div className="absolute right-0 mt-2 w-56 rounded-xl border border-slate-200 bg-white shadow-xl py-1.5 z-50">
              <div className="px-4 py-2 border-b border-slate-100">
                <p className="text-xs font-bold text-slate-900">
                  Pastor Emmanuel Adeyemi
                </p>
                <p className="text-[11px] text-slate-500">
                  superadmin@sanctuaryos.org
                </p>
              </div>
              <button
                onClick={() => {
                  onNavigate("settings");
                  setProfileOpen(false);
                }}
                className="flex w-full items-center gap-2.5 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                <User className="w-4 h-4 text-slate-400" /> My Profile & Settings
              </button>
              <button
                onClick={() => {
                  onNavigate("roles");
                  setProfileOpen(false);
                }}
                className="flex w-full items-center gap-2.5 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                <Shield className="w-4 h-4 text-slate-400" /> Roles & Permissions
              </button>
              <div className="my-1 border-t border-slate-100" />
              <button
                onClick={() => {
                  setProfileOpen(false);
                  onLogoutClick();
                }}
                className="flex w-full items-center gap-2.5 px-4 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50"
              >
                <LogOut className="w-4 h-4" /> Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}