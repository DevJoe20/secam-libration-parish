"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { SIDEBAR_GROUPS } from "@/lib/navigation";

export default function Sidebar({ collapsed, setCollapsed, onLogoutClick }) {
  const pathname = usePathname();
  const basePath = "/dashboard/super-admin";

  return (
    <aside
      className={`fixed inset-y-0 left-0 z-40 bg-slate-900 text-slate-300 transition-all duration-300 ${
        collapsed ? "w-20" : "w-72"
      }`}
    >
      <div className="flex h-full flex-col overflow-y-auto px-3 py-4">
        
        {/* Logo / Header area */}
        <div className="mb-6 flex items-center justify-between px-2">
          {!collapsed && <span className="text-lg font-bold text-white">Secam Admin</span>}
          <button onClick={() => setCollapsed(!collapsed)} className="p-2 hover:bg-slate-800 rounded-lg">
            ☰
          </button>
        </div>

        {/* Navigation Groups */}
        <nav className="flex-1 space-y-6">
          {SIDEBAR_GROUPS.map((group) => (
            <div key={group.title}>
              {!collapsed && (
                <h3 className="mb-2 px-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  {group.title}
                </h3>
              )}
              <ul className="space-y-1">
                {group.items.map((item) => {
                  // Construct the full URL. If id is "", it maps to the base dashboard.
                  const href = item.id ? `${basePath}/${item.id}` : basePath;
                  
                  // Check if this item is the currently active route
                  const isActive = pathname === href;

                  return (
                    <li key={item.label}>
                      <Link
                        href={href}
                        className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                          isActive
                            ? "bg-indigo-600 text-white"
                            : "hover:bg-slate-800 hover:text-white"
                        }`}
                      >
                        <span className="text-lg">{item.icon}</span>
                        {!collapsed && (
                          <span className="flex-1">{item.label}</span>
                        )}
                        {!collapsed && item.badge && (
                          <span className="rounded-full bg-rose-500 px-2 py-0.5 text-xs text-white">
                            {item.badge}
                          </span>
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        {/* Logout Button */}
        <div className="mt-6 border-t border-slate-800 pt-4">
          <button
            onClick={onLogoutClick}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-rose-400 hover:bg-slate-800"
          >
            <span className="text-lg">⎋</span>
            {!collapsed && <span>Logout</span>}
          </button>
        </div>
      </div>
    </aside>
  );
}