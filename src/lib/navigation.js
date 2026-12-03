export const SIDEBAR_GROUPS = [
  { 
    title: "DASHBOARD OVERVIEW", 
    items: [
      { id: "dashboard", label: "Dashboard", icon: "🏠" }
    ]
  },
  {
    title: "CHURCH MANAGEMENT",
    items: [
      { id: "members", label: "Members Management", icon: "👥" },
      { id: "departments", label: "Departments Management", icon: "🏛" },
      { id: "leadership", label: "Leadership Management", icon: "★" },
      { id: "admins", label: "Church Administrators", icon: "🛡" },
      { id: "visitors", label: "Visitors Management", icon: "➕", badge: 4 },
    ],
  },
  {
    title: "CONTENT MANAGEMENT",
    items: [
      { id: "media", label: "Media Management", icon: "🖼" },
      { id: "events", label: "Events & Programmes", icon: "📅" },
      { id: "announcements", label: "Announcements", icon: "📢" },
      { id: "prayers", label: "Prayer Requests", icon: "🙏", badge: 7 },
      { id: "testimonies", label: "Testimonies", icon: "💬" },
    ],
  },
  {
    title: "CHURCH OPERATIONS",
    items: [
      { id: "attendance", label: "Attendance Management", icon: "📋" },
      { id: "finance", label: "Financial Management", icon: "💼" },
    ],
  },
  {
    title: "REPORTS & MONITORING",
    items: [
      { id: "reports", label: "Reports & Analytics", icon: "📊" },
      { id: "logs", label: "Activity Logs", icon: "⚡" },
    ],
  },
  {
    title: "SYSTEM CONFIGURATION",
    items: [
      { id: "roles", label: "Roles & Permissions", icon: "🔑" },
      { id: "website", label: "Website Management", icon: "🌐" },
      { id: "settings", label: "System Settings", icon: "⚙" },
    ],
  },
];