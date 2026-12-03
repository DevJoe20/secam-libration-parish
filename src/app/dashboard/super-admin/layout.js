// src/app/admin/layout.js
"use client";

import React, { useState } from "react";
import Sidebar from "@/components/Admin/Sidebar";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import Navbar from "@/components/Admin/Navbar";

export default function AdminLayout({ children }) {
  const [collapsed, setCollapsed] = useState(false);
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);
  const router = useRouter();

  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) {
      console.error("Logout error:", error);
      return;
    }
    router.replace("/auth/signin");
    router.refresh();
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* SIDEBAR (Now handles its own active states) */}
      <Sidebar
        collapsed={collapsed}
        setCollapsed={setCollapsed}
        onLogoutClick={() => setLogoutModalOpen(true)}
      />

      {/* MAIN CONTENT AREA */}
      <div
        className={`flex flex-col min-h-screen transition-all duration-300 ${
          collapsed ? "pl-20" : "pl-72"
        }`}
      >
        <Navbar />

        <main className="flex-1 p-6 space-y-6">
          {children}
        </main>
      </div>

      {/* LOGOUT MODAL (Unchanged) */}
      {logoutModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl">
            <h3 className="text-base font-bold text-slate-900">
              Confirm Super Admin Logout
            </h3>
            <p className="mt-1.5 text-xs text-slate-500">
              Are you sure you want to end your current administrative session?
            </p>
            <div className="mt-5 flex justify-end gap-2.5">
              <button
                onClick={() => setLogoutModalOpen(false)}
                className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  handleLogout();
                  setLogoutModalOpen(false);
                }}
                className="rounded-lg bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700"
              >
                ⎋ Logout
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}