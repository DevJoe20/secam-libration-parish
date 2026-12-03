"use client";

import React, { useState, useMemo } from "react";
import Sidebar from "@/components/Admin/Sidebar";
// import Navbar from "@/components/Admin/Navbar";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

const SAMPLE_MEMBERS = [
  { id: "M-101", name: "Chinedu Eze", dept: "Choir & Worship", role: "Deacon", status: "Active" },
  { id: "M-102", name: "Amina Bello", dept: "Children's Ministry", role: "Coordinator", status: "Active" },
  { id: "M-103", name: "David Mensah", dept: "Media & Technical", role: "Member", status: "Active" },
  { id: "M-104", name: "Grace Osei", dept: "Ushering & Protocol", role: "Lead Usher", status: "On Leave" },
];

export default function SuperAdminDashboardPage() {
  const [activeTab, setActiveTab] = useState("members");
  const [collapsed, setCollapsed] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);

  
  const filteredMembers = SAMPLE_MEMBERS.filter(
    (m) =>
      m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.dept.toLowerCase().includes(searchQuery.toLowerCase())
  );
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
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        collapsed={collapsed}
        setCollapsed={setCollapsed}
        onLogoutClick={() => setLogoutModalOpen(true)}
      />

      <div
        className={`flex flex-col min-h-screen transition-all duration-300 ${
          collapsed ? "pl-20" : "pl-72"
        }`}
      >
        <main className="flex-1 p-6 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-xs font-medium text-slate-500">Total Active Members</p>
              <p className="mt-2 text-2xl font-bold text-slate-900">2,480</p>
              <span className="mt-1 inline-block text-xs font-medium text-emerald-600">
                +4.2% this month
              </span>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-xs font-medium text-slate-500">Sunday Attendance</p>
              <p className="mt-2 text-2xl font-bold text-slate-900">1,915</p>
              <span className="mt-1 inline-block text-xs font-medium text-indigo-600">
                3 Services Combined
              </span>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-xs font-medium text-slate-500">New Visitors (30d)</p>
              <p className="mt-2 text-2xl font-bold text-slate-900">64</p>
              <span className="mt-1 inline-block text-xs font-medium text-amber-600">
                4 awaiting follow-up
              </span>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-xs font-medium text-slate-500">Monthly Tithes & Offerings</p>
              <p className="mt-2 text-2xl font-bold text-slate-900">$48,920</p>
              <span className="mt-1 inline-block text-xs font-medium text-emerald-600">
                Reconciled
              </span>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <div className="flex items-center gap-2.5">
                <span className="text-xl">{activeMeta.icon}</span>
                <h2 className="text-base font-bold text-slate-900">
                  {activeMeta.sectionTitle}
                </h2>
              </div>
              <button className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 transition">
                + Add New Record
              </button>
            </div>

            {activeTab === "members" ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                      <th className="px-6 py-3">Member ID</th>
                      <th className="px-6 py-3">Full Name</th>
                      <th className="px-6 py-3">Department</th>
                      <th className="px-6 py-3">Role</th>
                      <th className="px-6 py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {filteredMembers.map((member) => (
                      <tr key={member.id} className="hover:bg-slate-50/80">
                        <td className="px-6 py-3.5 font-mono text-xs text-slate-500">
                          {member.id}
                        </td>
                        <td className="px-6 py-3.5 font-semibold text-slate-900">
                          {member.name}
                        </td>
                        <td className="px-6 py-3.5 text-slate-600">{member.dept}</td>
                        <td className="px-6 py-3.5 text-slate-600">{member.role}</td>
                        <td className="px-6 py-3.5">
                          <span
                            className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                              member.status === "Active"
                                ? "bg-emerald-50 text-emerald-700"
                                : "bg-amber-50 text-amber-700"
                            }`}
                          >
                            {member.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="p-10 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-indigo-50 text-2xl">
                  {activeMeta.icon}
                </div>
                <h3 className="mt-3 text-sm font-bold text-slate-900">
                  {activeMeta.sectionTitle} Module Ready
                </h3>
                <p className="mt-1 text-xs text-slate-500 max-w-md mx-auto">
                  Connect your Next.js API routes or Server Actions here to manage{" "}
                  {activeMeta.sectionTitle.toLowerCase()} records, permissions, and audit trails.
                </p>
              </div>
            )}
          </div>
        </main>
      </div>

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