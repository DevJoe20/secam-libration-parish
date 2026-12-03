"use client";

import React, { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

const RECORDS_PER_PAGE = 10;

const EMPTY_FORM = {
  membership_number: "",
  first_name: "",
  last_name: "",
  gender: "",
  date_of_birth: "",
  phone: "",
  email: "",
  address: "",
  marital_status: "",
  member_since: new Date().toISOString().split("T")[0],
  membership_status: "active",
  selected_profile_id: "",
  create_portal_account: false,
  temp_password: "",
  role_ids: [],
};

function getInitials(firstName = "", lastName = "") {
  const f = (firstName || "").trim()[0] || "";
  const l = (lastName || "").trim()[0] || "";
  return `${f}${l}`.toUpperCase() || "MB";
}

function formatStatusLabel(status) {
  if (!status) return "Active";
  return status.charAt(0).toUpperCase() + status.slice(1).toLowerCase();
}

function formatSupabaseError(err, fallback = "Failed to save member.") {
  if (!err) return fallback;
  const parts = [
    err?.message,
    err?.details,
    err?.hint,
    err?.code ? `(Code: ${err.code})` : "",
  ].filter(Boolean);
  return parts.length > 0 ? parts.join(" — ") : fallback;
}

export default function MembersManagement() {
  const [members, setMembers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [profiles, setProfiles] = useState([]);
  const [currentUserId, setCurrentUserId] = useState(null);
  const [totalFilteredCount, setTotalFilteredCount] = useState(0);
  const [statsCounts, setStatsCounts] = useState({
    total: 0,
    active: 0,
    inactive: 0,
    newThisMonth: 0,
  });

  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [deletingId, setDeletingId] = useState(null);

  // Search & Filter states
  const [searchQuery, setSearchQuery] = useState("");
  const [genderFilter, setGenderFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [page, setPage] = useState(1);

  // Modal states: "create" | "edit" | "view" | null
  const [modalMode, setModalMode] = useState(null);
  const [selectedMember, setSelectedMember] = useState(null);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  const fetchCurrentUser = useCallback(async () => {
    try {
      const { data } = await supabase.auth.getUser();
      if (data?.user?.id) {
        setCurrentUserId(data.user.id);
      }
    } catch (err) {
      console.error("Error getting current user:", err);
    }
  }, []);

  const fetchRoles = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from("roles")
        .select("id, role_name, description")
        .order("id", { ascending: true });

      if (error) throw error;
      setRoles(data || []);
    } catch (err) {
      console.error("Error loading roles:", err);
    }
  }, []);

  const fetchSummaryStats = useCallback(async () => {
    try {
      const now = new Date();
      const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
        .toISOString()
        .split("T")[0];

      const [totalRes, activeRes, inactiveRes, newRes] = await Promise.all([
        supabase.from("members").select("*", { count: "exact", head: true }),
        supabase
          .from("members")
          .select("*", { count: "exact", head: true })
          .eq("membership_status", "active"),
        supabase
          .from("members")
          .select("*", { count: "exact", head: true })
          .eq("membership_status", "inactive"),
        supabase
          .from("members")
          .select("*", { count: "exact", head: true })
          .gte("member_since", firstDayOfMonth),
      ]);

      setStatsCounts({
        total: totalRes.count ?? 0,
        active: activeRes.count ?? 0,
        inactive: inactiveRes.count ?? 0,
        newThisMonth: newRes.count ?? 0,
      });
    } catch (err) {
      console.error("Error loading member stats:", err);
    }
  }, []);

  const fetchMembers = useCallback(async () => {
    setLoading(true);
    setErrorMsg("");

    try {
      const [profilesRes, userRolesRes] = await Promise.all([
        supabase
          .from("profiles")
          .select("id, first_name, last_name, email, phone, avatar_url, role_id")
          .order("first_name", { ascending: true }),
        supabase.from("user_roles").select(`
          id,
          user_id,
          role_id,
          roles (
            id,
            role_name
          )
        `),
      ]);

      const allProfiles = profilesRes.data || [];
      setProfiles(allProfiles);

      const profileById = {};
      const profileByEmail = {};
      for (const p of allProfiles) {
        if (p.id) profileById[p.id] = p;
        if (p.email) profileByEmail[p.email.toLowerCase()] = p;
      }

      const rolesByUserId = {};
      for (const ur of userRolesRes.data || []) {
        if (!ur.user_id) continue;
        if (!rolesByUserId[ur.user_id]) {
          rolesByUserId[ur.user_id] = [];
        }
        const roleObj = ur.roles
          ? { id: ur.roles.id, role_name: ur.roles.role_name }
          : { id: ur.role_id, role_name: `Role #${ur.role_id}` };

        if (!rolesByUserId[ur.user_id].some((r) => r.id === roleObj.id)) {
          rolesByUserId[ur.user_id].push(roleObj);
        }
      }

      let allowedUserIds = null;
      if (roleFilter) {
        const targetRoleId = Number(roleFilter);
        const matchingIds = new Set();

        for (const ur of userRolesRes.data || []) {
          if (Number(ur.role_id) === targetRoleId && ur.user_id) {
            matchingIds.add(ur.user_id);
          }
        }
        for (const p of allProfiles) {
          if (Number(p.role_id) === targetRoleId && p.id) {
            matchingIds.add(p.id);
          }
        }
        allowedUserIds = Array.from(matchingIds);
      }

      const from = (page - 1) * RECORDS_PER_PAGE;
      const to = from + RECORDS_PER_PAGE - 1;

      let query = supabase.from("members").select(
        `
          id,
          user_id,
          membership_number,
          first_name,
          last_name,
          gender,
          date_of_birth,
          phone,
          email,
          address,
          marital_status,
          member_since,
          membership_status,
          created_at
        `,
        { count: "exact" }
      );

      const trimmedSearch = searchQuery.trim();
      if (trimmedSearch) {
        const safe = trimmedSearch.replace(/,/g, "");
        query = query.or(
          `first_name.ilike.%${safe}%,last_name.ilike.%${safe}%,membership_number.ilike.%${safe}%,phone.ilike.%${safe}%,email.ilike.%${safe}%`
        );
      }

      if (genderFilter) {
        query = query.eq("gender", genderFilter);
      }

      if (statusFilter) {
        query = query.eq("membership_status", statusFilter);
      }

      if (dateFilter) {
        query = query.eq("member_since", dateFilter);
      }

      if (allowedUserIds !== null) {
        if (allowedUserIds.length === 0) {
          setMembers([]);
          setTotalFilteredCount(0);
          setLoading(false);
          return;
        }
        query = query.in("user_id", allowedUserIds);
      }

      const { data: memberRows, error, count } = await query
        .order("created_at", { ascending: false })
        .range(from, to);

      if (error) throw error;

      const formatted = (memberRows || []).map((m) => {
        const matchedProfile =
          (m.user_id && profileById[m.user_id]) ||
          (m.email && profileByEmail[m.email.toLowerCase()]) ||
          null;

        const effectiveUserId = m.user_id || matchedProfile?.id || null;
        let memberRoles = effectiveUserId
          ? rolesByUserId[effectiveUserId] || []
          : [];

        if (memberRoles.length === 0 && matchedProfile?.role_id) {
          const foundRole = roles.find(
            (r) => Number(r.id) === Number(matchedProfile.role_id)
          );
          if (foundRole) {
            memberRoles = [
              { id: foundRole.id, role_name: foundRole.role_name },
            ];
          }
        }

        return {
          ...m,
          initials: getInitials(m.first_name, m.last_name),
          fullName: `${m.first_name || ""} ${m.last_name || ""}`.trim(),
          avatarUrl: matchedProfile?.avatar_url || null,
          profileId: matchedProfile?.id || null,
          effectiveUserId,
          memberRoles,
          roleIds: memberRoles.map((r) => Number(r.id)),
        };
      });

      setMembers(formatted);
      setTotalFilteredCount(count ?? 0);
    } catch (err) {
      console.error("Error fetching members:", JSON.stringify(err), err);
      setErrorMsg(
        formatSupabaseError(err, "Failed to load members from database.")
      );
    } finally {
      setLoading(false);
    }
  }, [page, searchQuery, genderFilter, statusFilter, roleFilter, dateFilter, roles]);

  useEffect(() => {
    fetchCurrentUser();
    fetchRoles();
    fetchSummaryStats();
  }, [fetchCurrentUser, fetchRoles, fetchSummaryStats]);

  useEffect(() => {
    fetchMembers();
  }, [fetchMembers]);

  // Modal Openers
  const openCreateModal = () => {
    const nextNum = String(statsCounts.total + 1).padStart(4, "0");
    const defaultMemberRole =
      roles.find((r) => r.role_name?.toLowerCase() === "member") ||
      roles.find((r) => Number(r.id) === 5);

    setSelectedMember(null);
    setFormError("");
    setFormData({
      ...EMPTY_FORM,
      membership_number: `SECAM-${nextNum}`,
      member_since: new Date().toISOString().split("T")[0],
      role_ids: defaultMemberRole ? [Number(defaultMemberRole.id)] : [],
    });
    setModalMode("create");
  };

  const openEditModal = (member) => {
    setSelectedMember(member);
    setFormError("");
    setFormData({
      membership_number: member.membership_number || "",
      first_name: member.first_name || "",
      last_name: member.last_name || "",
      gender: member.gender || "",
      date_of_birth: member.date_of_birth || "",
      phone: member.phone || "",
      email: member.email || "",
      address: member.address || "",
      marital_status: member.marital_status || "",
      member_since: member.member_since || "",
      membership_status: member.membership_status || "active",
      selected_profile_id: member.effectiveUserId || "",
      create_portal_account: false,
      temp_password: "",
      role_ids: member.roleIds || [],
    });
    setModalMode("edit");
  };

  const openViewModal = (member) => {
    setSelectedMember(member);
    setModalMode("view");
  };

  const closeModal = () => {
    if (saving) return;
    setModalMode(null);
    setSelectedMember(null);
    setFormError("");
  };

  const handleFormChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSelectExistingProfile = async (profileId) => {
    if (!profileId) {
      setFormData((prev) => ({ ...prev, selected_profile_id: "" }));
      return;
    }

    const chosen = profiles.find((p) => p.id === profileId);
    if (!chosen) return;

    const { data: existingUserRoles } = await supabase
      .from("user_roles")
      .select("role_id")
      .eq("user_id", profileId);

    const existingIds = (existingUserRoles || []).map((r) => Number(r.role_id));
    if (existingIds.length === 0 && chosen.role_id) {
      existingIds.push(Number(chosen.role_id));
    }

    setFormData((prev) => ({
      ...prev,
      selected_profile_id: profileId,
      create_portal_account: false,
      first_name: prev.first_name || chosen.first_name || "",
      last_name: prev.last_name || chosen.last_name || "",
      email: chosen.email || prev.email || "",
      phone: prev.phone || chosen.phone || "",
      role_ids: existingIds.length > 0 ? existingIds : prev.role_ids,
    }));
  };

  const handleToggleRole = (roleId) => {
    const numericId = Number(roleId);
    setFormData((prev) => {
      const exists = prev.role_ids.includes(numericId);
      return {
        ...prev,
        role_ids: exists
          ? prev.role_ids.filter((id) => id !== numericId)
          : [...prev.role_ids, numericId],
      };
    });
  };

  const syncUserRoles = async (targetUserId, selectedRoleIds) => {
    if (!targetUserId) return;

    const normalizedIds = Array.from(
      new Set((selectedRoleIds || []).map((id) => Number(id)))
    );

    const { data: existingRows, error: existingErr } = await supabase
      .from("user_roles")
      .select("id, role_id")
      .eq("user_id", targetUserId);

    if (existingErr) throw existingErr;

    const existingRoleIds = (existingRows || []).map((r) => Number(r.role_id));
    const toAdd = normalizedIds.filter((id) => !existingRoleIds.includes(id));
    const toRemove = existingRoleIds.filter((id) => !normalizedIds.includes(id));

    if (toRemove.length > 0) {
      const { error: delErr } = await supabase
        .from("user_roles")
        .delete()
        .eq("user_id", targetUserId)
        .in("role_id", toRemove);
      if (delErr) throw delErr;
    }

    if (toAdd.length > 0) {
      const insertRows = toAdd.map((roleId) => ({
        user_id: targetUserId,
        role_id: roleId,
        assigned_by: currentUserId || null,
      }));
      const { error: insErr } = await supabase
        .from("user_roles")
        .insert(insertRows);
      if (insErr) throw insErr;
    }

    const profilePatch = {
      first_name: formData.first_name.trim(),
      last_name: formData.last_name.trim(),
      phone: formData.phone.trim() || null,
    };
    if (normalizedIds.length > 0) {
      profilePatch.role_id = normalizedIds[0];
    }

    const { error: profErr } = await supabase
      .from("profiles")
      .update(profilePatch)
      .eq("id", targetUserId);

    if (profErr) {
      console.warn(
        "Synced user_roles, but profiles update warned:",
        JSON.stringify(profErr),
        profErr
      );
    }
  };

  const handleSaveMember = async (e) => {
    e.preventDefault();
    setFormError("");

    const trimmedMembershipNumber = formData.membership_number.trim();
    const trimmedFirstName = formData.first_name.trim();
    const trimmedLastName = formData.last_name.trim();
    const trimmedEmail = formData.email.trim() || null;

    if (!trimmedMembershipNumber || !trimmedFirstName || !trimmedLastName) {
      setFormError(
        "Membership Number, First Name, and Last Name are required."
      );
      return;
    }

    if (formData.create_portal_account) {
      if (!trimmedEmail) {
        setFormError(
          "An email address is required when creating a portal account to assign roles."
        );
        return;
      }
      if (!formData.temp_password || formData.temp_password.length < 6) {
        setFormError(
          "Please provide a temporary password of at least 6 characters."
        );
        return;
      }
    }

    setSaving(true);

    try {
      let linkedUserId =
        formData.selected_profile_id || selectedMember?.user_id || null;

      if (!linkedUserId && trimmedEmail) {
        const { data: existingProfile } = await supabase
          .from("profiles")
          .select("id")
          .eq("email", trimmedEmail)
          .maybeSingle();

        if (existingProfile?.id) {
          linkedUserId = existingProfile.id;
        }
      }

      if (!linkedUserId && formData.create_portal_account && trimmedEmail) {
        const primaryRoleId =
          formData.role_ids.length > 0 ? Number(formData.role_ids[0]) : 5;

        const { data: signUpData, error: signUpError } =
          await supabase.auth.signUp({
            email: trimmedEmail,
            password: formData.temp_password,
            options: {
              data: {
                first_name: trimmedFirstName,
                last_name: trimmedLastName,
              },
            },
          });

        if (signUpError) throw signUpError;

        const newUserId = signUpData?.user?.id;
        if (!newUserId) {
          throw new Error(
            "Auth user was not returned. Check your Supabase Auth sign-up settings."
          );
        }

        const { error: upsertProfileError } = await supabase
          .from("profiles")
          .upsert(
            [
              {
                id: newUserId,
                first_name: trimmedFirstName,
                last_name: trimmedLastName,
                email: trimmedEmail,
                phone: formData.phone.trim() || null,
                role_id: primaryRoleId,
              },
            ],
            { onConflict: "id" }
          );

        if (upsertProfileError) throw upsertProfileError;

        linkedUserId = newUserId;
      }

      if (!linkedUserId && formData.role_ids.length > 0) {
        setFormError(
          "To assign roles in public.user_roles, either select an existing profile, enter an email linked to a profile, or check 'Create portal account for this member' below."
        );
        setSaving(false);
        return;
      }

      const payload = {
        membership_number: trimmedMembershipNumber,
        first_name: trimmedFirstName,
        last_name: trimmedLastName,
        gender: formData.gender || null,
        date_of_birth: formData.date_of_birth || null,
        phone: formData.phone.trim() || null,
        email: trimmedEmail,
        address: formData.address.trim() || null,
        marital_status: formData.marital_status || null,
        member_since: formData.member_since || null,
        membership_status: formData.membership_status || "active",
        user_id: linkedUserId,
      };

      if (modalMode === "create") {
        const { error: insertError } = await supabase
          .from("members")
          .insert([payload]);
        if (insertError) throw insertError;
      } else if (modalMode === "edit" && selectedMember) {
        const { error: updateError } = await supabase
          .from("members")
          .update(payload)
          .eq("id", selectedMember.id);
        if (updateError) throw updateError;
      }

      if (linkedUserId) {
        await syncUserRoles(linkedUserId, formData.role_ids);
      }

      setModalMode(null);
      setSelectedMember(null);
      await Promise.all([fetchMembers(), fetchSummaryStats()]);
    } catch (err) {
      const serialized = {
        message: err?.message,
        details: err?.details,
        hint: err?.hint,
        code: err?.code,
        status: err?.status,
        name: err?.name,
        stack: err?.stack,
      };
      console.error("Error saving member:", JSON.stringify(serialized), err);

      if (err?.code === "23505") {
        setFormError(
          "Duplicate entry: Membership Number or linked User Account already exists."
        );
      } else if (err?.code === "42501") {
        setFormError(
          "Permission denied by Row Level Security (RLS). Check your Supabase INSERT/UPDATE policies on members, profiles, and user_roles."
        );
      } else {
        setFormError(formatSupabaseError(err, "Failed to save member."));
      }
    } finally {
      setSaving(false);
    }
  };

  const handleClearFilters = () => {
    setSearchQuery("");
    setGenderFilter("");
    setStatusFilter("");
    setRoleFilter("");
    setDateFilter("");
    setPage(1);
  };

  const handleDelete = async (member) => {
    const confirmed = window.confirm(
      `Delete member "${member.fullName}" (${member.membership_number})? This cannot be undone.`
    );
    if (!confirmed) return;

    setDeletingId(member.id);
    setErrorMsg("");

    try {
      const { error } = await supabase
        .from("members")
        .delete()
        .eq("id", member.id);

      if (error) throw error;

      await Promise.all([fetchMembers(), fetchSummaryStats()]);
    } catch (err) {
      console.error("Error deleting member:", JSON.stringify(err), err);
      setErrorMsg(formatSupabaseError(err, "Failed to delete member."));
    } finally {
      setDeletingId(null);
    }
  };

  const handleExportCSV = async () => {
    try {
      let query = supabase.from("members").select(`
        membership_number,
        first_name,
        last_name,
        gender,
        date_of_birth,
        phone,
        email,
        address,
        marital_status,
        member_since,
        membership_status
      `);

      const trimmedSearch = searchQuery.trim();
      if (trimmedSearch) {
        const safe = trimmedSearch.replace(/,/g, "");
        query = query.or(
          `first_name.ilike.%${safe}%,last_name.ilike.%${safe}%,membership_number.ilike.%${safe}%,phone.ilike.%${safe}%,email.ilike.%${safe}%`
        );
      }
      if (genderFilter) query = query.eq("gender", genderFilter);
      if (statusFilter) query = query.eq("membership_status", statusFilter);
      if (dateFilter) query = query.eq("member_since", dateFilter);

      const { data, error } = await query.order("created_at", {
        ascending: false,
      });
      if (error) throw error;

      const headers = [
        "Membership Number",
        "First Name",
        "Last Name",
        "Gender",
        "Date of Birth",
        "Phone",
        "Email",
        "Address",
        "Marital Status",
        "Member Since",
        "Membership Status",
      ];

      const escapeCsv = (val) => {
        const str = val == null ? "" : String(val);
        return `"${str.replace(/"/g, '""')}"`;
      };

      const csvLines = [
        headers.map(escapeCsv).join(","),
        ...(data || []).map((row) =>
          [
            row.membership_number,
            row.first_name,
            row.last_name,
            row.gender,
            row.date_of_birth,
            row.phone,
            row.email,
            row.address,
            row.marital_status,
            row.member_since,
            row.membership_status,
          ]
            .map(escapeCsv)
            .join(",")
        ),
      ];

      const blob = new Blob([csvLines.join("\n")], {
        type: "text/csv;charset=utf-8;",
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", "church-members.csv");
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Error exporting CSV:", JSON.stringify(err), err);
      setErrorMsg(formatSupabaseError(err, "Failed to export members."));
    }
  };

  const totalPages = Math.max(
    1,
    Math.ceil(totalFilteredCount / RECORDS_PER_PAGE)
  );

  const linkedUserIdsSet = new Set(
    members.map((m) => m.user_id).filter(Boolean)
  );

  const stats = [
    {
      label: "Total Members",
      value: statsCounts.total.toLocaleString(),
      sublabel: "Registered church members",
      valueColor: "text-[#4a85c5]",
      icon: (
        <svg
          className="h-4 w-4 text-[#5b2d7a]"
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5s-3 1.34-3 3 1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z" />
        </svg>
      ),
    },
    {
      label: "Active Members",
      value: statsCounts.active.toLocaleString(),
      sublabel: "Currently active",
      valueColor: "text-[#4a85c5]",
      icon: (
        <span className="inline-flex h-4 w-4 items-center justify-center rounded-[3px] bg-[#16a34a] text-white">
          <svg
            className="h-3 w-3"
            viewBox="0 0 20 20"
            fill="currentColor"
            aria-hidden="true"
          >
            <path
              fillRule="evenodd"
              d="M16.704 5.29a1 1 0 010 1.42l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.42L8 12.586l7.293-7.293a1 1 0 011.411-.003z"
              clipRule="evenodd"
            />
          </svg>
        </span>
      ),
    },
    {
      label: "Inactive Members",
      value: statsCounts.inactive.toLocaleString(),
      sublabel: "Currently inactive",
      valueColor: "text-[#9c7324]",
      icon: (
        <span className="inline-flex h-4 w-4 items-center justify-center gap-0.5 text-[#1e293b]">
          <span className="h-3 w-[2.5px] rounded-full bg-current" />
          <span className="h-3 w-[2.5px] rounded-full bg-current" />
        </span>
      ),
    },
    {
      label: "New Members",
      value: statsCounts.newThisMonth.toLocaleString(),
      sublabel: "Registered this month",
      valueColor: "text-[#4a85c5]",
      icon: (
        <svg
          className="h-4 w-4 text-[#eab308]"
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M12 2l1.8 4.6L18.4 8.4l-4.6 1.8L12 14.8l-1.8-4.6L5.6 8.4l4.6-1.8L12 2zm7 11l1.1 2.8L23 17l-2.9 1.2L19 21l-1.1-2.8L15 17l2.9-1.2L19 13z" />
        </svg>
      ),
    },
  ];

  return (
    <div className="min-h-screen bg-[#f8fafc] px-4 py-6 text-[#1e293b] sm:px-8">
      <div className="mx-auto max-w-6xl space-y-6">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="font-serif text-3xl font-bold tracking-tight text-[#111827] sm:text-4xl">
              Members Management
            </h1>
            <p className="mt-1 text-sm text-[#4b5563]">
              Manage church members, membership registrations, personal information,
              roles and membership records.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex items-center justify-center rounded-md bg-[#4c86c6] px-4 py-2 text-sm font-medium text-white shadow-xs transition hover:bg-[#3b73b0] focus:outline-none focus:ring-2 focus:ring-[#4c86c6]/40"
            >
              Register New Member
            </button>
            <button
              type="button"
              onClick={handleExportCSV}
              className="inline-flex items-center justify-center rounded-md border border-[#cbd5e1] bg-white px-4 py-2 text-sm font-medium text-[#4c86c6] shadow-2xs transition hover:bg-[#f1f5f9] focus:outline-none focus:ring-2 focus:ring-[#4c86c6]/30"
            >
              Export Members
            </button>
          </div>
        </div>

        {errorMsg && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {errorMsg}
          </div>
        )}

        {/* Stat Cards */}
        <div className="grid grid-cols-1 gap-4">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="rounded-xl border border-[#e5e7eb] bg-white px-6 py-5 shadow-[0_2px_10px_rgba(15,23,42,0.04)]"
            >
              <div className="flex items-center gap-2 text-sm font-medium text-[#1f2937]">
                {stat.icon}
                <span>{stat.label}</span>
              </div>
              <div
                className={`mt-2.5 font-serif text-3xl font-bold leading-none ${stat.valueColor}`}
              >
                {stat.value}
              </div>
              <p className="mt-2.5 text-xs text-[#6b7280]">{stat.sublabel}</p>
            </div>
          ))}
        </div>

        {/* Search and Filters */}
        <div className="rounded-xl border border-[#e5e7eb] bg-white p-6 shadow-[0_2px_10px_rgba(15,23,42,0.04)]">
          <h2 className="font-serif text-xl font-bold text-[#111827]">
            Search and Filters
          </h2>
          <p className="mt-1 text-xs text-[#4b5563]">
            Search by Member Name · Membership ID · Phone Number. Filter by
            Gender · Membership Status · Role · Registration Date.
          </p>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Name, ID, phone, or email..."
              aria-label="Search by Member Name, Membership ID, or Phone Number"
              className="rounded-md border border-[#d1d5db] bg-white px-3 py-2 text-sm text-[#111827] placeholder-[#9ca3af] focus:border-[#4c86c6] focus:outline-none"
            />

            <select
              value={genderFilter}
              onChange={(e) => {
                setGenderFilter(e.target.value);
                setPage(1);
              }}
              aria-label="Filter by Gender"
              className="rounded-md border border-[#d1d5db] bg-white px-3 py-2 text-sm text-[#374151] focus:border-[#4c86c6] focus:outline-none"
            >
              <option value="">All Genders</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              aria-label="Filter by Membership Status"
              className="rounded-md border border-[#d1d5db] bg-white px-3 py-2 text-sm text-[#374151] focus:border-[#4c86c6] focus:outline-none"
            >
              <option value="">All Statuses</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="transferred">Transferred</option>
              <option value="deceased">Deceased</option>
            </select>

            <select
              value={roleFilter}
              onChange={(e) => {
                setRoleFilter(e.target.value);
                setPage(1);
              }}
              aria-label="Filter by Role"
              className="rounded-md border border-[#d1d5db] bg-white px-3 py-2 text-sm text-[#374151] focus:border-[#4c86c6] focus:outline-none"
            >
              <option value="">All Roles</option>
              {roles.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.role_name}
                </option>
              ))}
            </select>

            <input
              type="date"
              value={dateFilter}
              onChange={(e) => {
                setDateFilter(e.target.value);
                setPage(1);
              }}
              aria-label="Filter by Registration Date"
              className="rounded-md border border-[#d1d5db] bg-white px-3 py-2 text-sm text-[#374151] focus:border-[#4c86c6] focus:outline-none"
            />
          </div>

          <button
            type="button"
            onClick={handleClearFilters}
            className="mt-4 w-full rounded-md bg-[#1e2731] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#111827] focus:outline-none focus:ring-2 focus:ring-[#1e2731]/40"
          >
            Clear Filters
          </button>
        </div>

        {/* Members Table & Footer */}
        <div className="overflow-hidden rounded-xl border border-[#e5e7eb] bg-white shadow-[0_2px_10px_rgba(15,23,42,0.04)]">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="bg-[#1e2731] text-xs font-semibold text-white">
                  <th className="px-4 py-3.5">Photo</th>
                  <th className="px-4 py-3.5">Full Name</th>
                  <th className="px-4 py-3.5">Membership ID</th>
                  <th className="px-4 py-3.5">Roles</th>
                  <th className="px-4 py-3.5">Gender</th>
                  <th className="px-4 py-3.5">Email Address</th>
                  <th className="px-4 py-3.5">Phone Number</th>
                  <th className="px-4 py-3.5">Membership Date</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e5e7eb] bg-white">
                {loading ? (
                  <tr>
                    <td
                      colSpan={10}
                      className="px-4 py-8 text-center text-sm text-[#6b7280]"
                    >
                      Loading members...
                    </td>
                  </tr>
                ) : members.length > 0 ? (
                  members.map((member) => {
                    const statusLabel = formatStatusLabel(
                      member.membership_status
                    );
                    const isActive = member.membership_status === "active";

                    return (
                      <tr
                        key={member.id}
                        className="transition hover:bg-[#f9fafb]"
                      >
                        <td className="px-4 py-4">
                          {member.avatarUrl ? (
                            <img
                              src={member.avatarUrl}
                              alt={member.fullName}
                              className="h-8 w-8 rounded-full object-cover"
                            />
                          ) : (
                            <span className="font-medium text-[#b48a3c]">
                              {member.initials}
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-4 text-[#1f2937]">
                          <div className="max-w-[150px] leading-snug">
                            {member.fullName}
                          </div>
                        </td>
                        <td className="whitespace-nowrap px-4 py-4 text-[#1f2937]">
                          {member.membership_number}
                        </td>
                        <td className="px-4 py-4 text-[#1f2937]">
                          {member.memberRoles?.length > 0 ? (
                            <div className="flex max-w-[160px] flex-wrap gap-1">
                              {member.memberRoles.map((r) => (
                                <span
                                  key={r.id}
                                  className="inline-flex items-center rounded-full bg-[#eef4fb] px-2 py-0.5 text-[11px] font-medium capitalize text-[#3b73b0]"
                                >
                                  {r.role_name}
                                </span>
                              ))}
                            </div>
                          ) : (
                            <span className="text-xs text-[#9ca3af]">—</span>
                          )}
                        </td>
                        <td className="whitespace-nowrap px-4 py-4 capitalize text-[#1f2937]">
                          {member.gender || "—"}
                        </td>
                        <td className="px-4 py-4 text-[#1f2937]">
                          <div className="max-w-[160px] break-all leading-snug">
                            {member.email || "—"}
                          </div>
                        </td>
                        <td className="whitespace-nowrap px-4 py-4 text-[#1f2937]">
                          {member.phone || "—"}
                        </td>
                        <td className="whitespace-nowrap px-4 py-4 text-[#1f2937]">
                          {member.member_since || "—"}
                        </td>
                        <td className="whitespace-nowrap px-4 py-4">
                          <span
                            className={
                              isActive
                                ? "font-medium text-[#4c86c6]"
                                : "font-medium text-[#6b7280]"
                            }
                          >
                            {statusLabel}
                          </span>
                        </td>
                        <td className="px-4 py-4 text-[#4c86c6]">
                          <div className="max-w-[95px] leading-snug">
                            <button
                              type="button"
                              onClick={() => openViewModal(member)}
                              className="hover:underline"
                            >
                              View
                            </button>
                            {" · "}
                            <button
                              type="button"
                              onClick={() => openEditModal(member)}
                              className="hover:underline"
                            >
                              Edit
                            </button>
                            {" · "}
                            <button
                              type="button"
                              disabled={deletingId === member.id}
                              onClick={() => handleDelete(member)}
                              className="hover:underline disabled:opacity-50"
                            >
                              {deletingId === member.id ? "..." : "Delete"}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td
                      colSpan={10}
                      className="px-4 py-8 text-center text-sm text-[#6b7280]"
                    >
                      No members match the current search or filter criteria.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Footer Bar */}
          <div className="flex flex-col justify-between gap-3 border-t border-[#e5e7eb] bg-white px-5 py-4 text-xs text-[#374151] sm:flex-row sm:items-center">
            <div className="flex flex-wrap items-center gap-2">
              <span>
                Records per page: {RECORDS_PER_PAGE} · Page {page} of{" "}
                {totalPages} ({totalFilteredCount} matching)
              </span>
              <div className="ml-2 inline-flex items-center gap-1">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="rounded border border-[#d1d5db] px-2 py-0.5 text-[#374151] hover:bg-[#f3f4f6] disabled:opacity-40"
                >
                  Prev
                </button>
                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="rounded border border-[#d1d5db] px-2 py-0.5 text-[#374151] hover:bg-[#f3f4f6] disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 text-[#4c86c6]">
              <button
                type="button"
                onClick={handleExportCSV}
                className="hover:underline"
              >
                Export CSV
              </button>
              <span className="text-[#9ca3af]">·</span>
              <button
                type="button"
                onClick={handleExportCSV}
                className="hover:underline"
              >
                Export Excel
              </button>
              <span className="text-[#9ca3af]">·</span>
              <button
                type="button"
                onClick={() => window.print()}
                className="hover:underline"
              >
                Print
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Create / Edit Modal */}
      {(modalMode === "create" || modalMode === "edit") && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-[#e5e7eb] pb-4">
              <div>
                <h2 className="font-serif text-2xl font-bold text-[#111827]">
                  {modalMode === "create"
                    ? "Register New Member"
                    : "Edit Member Record"}
                </h2>
                <p className="mt-0.5 text-xs text-[#6b7280]">
                  {modalMode === "create"
                    ? "Register a church member and assign their role(s) immediately."
                    : `Updating ${selectedMember?.fullName} (${selectedMember?.membership_number})`}
                </p>
              </div>
              <button
                type="button"
                onClick={closeModal}
                className="rounded-md px-2.5 py-1 text-sm text-[#6b7280] hover:bg-[#f3f4f6] hover:text-[#111827]"
              >
                ✕
              </button>
            </div>

            {formError && (
              <div className="mt-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                {formError}
              </div>
            )}

            <form onSubmit={handleSaveMember} className="mt-5 space-y-4">
              {modalMode === "create" && profiles.length > 0 && (
                <div className="rounded-lg border border-[#e5e7eb] bg-[#f8fafc] p-3.5">
                  <label className="block text-xs font-semibold text-[#1f2937]">
                    Link Existing User Account / Profile (optional)
                  </label>
                  <select
                    value={formData.selected_profile_id}
                    onChange={(e) =>
                      handleSelectExistingProfile(e.target.value)
                    }
                    className="mt-1.5 w-full rounded-md border border-[#d1d5db] bg-white px-3 py-2 text-sm text-[#111827] focus:border-[#4c86c6] focus:outline-none"
                  >
                    <option value="">
                      — New member (match by email or create account below) —
                    </option>
                    {profiles.map((p) => {
                      const alreadyLinked = linkedUserIdsSet.has(p.id);
                      const labelName = `${p.first_name || ""} ${
                        p.last_name || ""
                      }`.trim();
                      return (
                        <option
                          key={p.id}
                          value={p.id}
                          disabled={alreadyLinked}
                        >
                          {labelName || p.email || p.id}
                          {p.email ? ` (${p.email})` : ""}
                          {alreadyLinked ? " — already linked" : ""}
                        </option>
                      );
                    })}
                  </select>
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-[#374151]">
                    Membership Number *
                  </label>
                  <input
                    type="text"
                    name="membership_number"
                    required
                    value={formData.membership_number}
                    onChange={handleFormChange}
                    placeholder="SECAM-0001"
                    className="mt-1 w-full rounded-md border border-[#d1d5db] px-3 py-2 text-sm text-[#111827] focus:border-[#4c86c6] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#374151]">
                    Membership Status
                  </label>
                  <select
                    name="membership_status"
                    value={formData.membership_status}
                    onChange={handleFormChange}
                    className="mt-1 w-full rounded-md border border-[#d1d5db] px-3 py-2 text-sm text-[#111827] focus:border-[#4c86c6] focus:outline-none"
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                    <option value="transferred">Transferred</option>
                    <option value="deceased">Deceased</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#374151]">
                    First Name *
                  </label>
                  <input
                    type="text"
                    name="first_name"
                    required
                    value={formData.first_name}
                    onChange={handleFormChange}
                    className="mt-1 w-full rounded-md border border-[#d1d5db] px-3 py-2 text-sm text-[#111827] focus:border-[#4c86c6] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#374151]">
                    Last Name *
                  </label>
                  <input
                    type="text"
                    name="last_name"
                    required
                    value={formData.last_name}
                    onChange={handleFormChange}
                    className="mt-1 w-full rounded-md border border-[#d1d5db] px-3 py-2 text-sm text-[#111827] focus:border-[#4c86c6] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#374151]">
                    Gender
                  </label>
                  <select
                    name="gender"
                    value={formData.gender}
                    onChange={handleFormChange}
                    className="mt-1 w-full rounded-md border border-[#d1d5db] px-3 py-2 text-sm text-[#111827] focus:border-[#4c86c6] focus:outline-none"
                  >
                    <option value="">Select gender</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#374151]">
                    Marital Status
                  </label>
                  <select
                    name="marital_status"
                    value={formData.marital_status}
                    onChange={handleFormChange}
                    className="mt-1 w-full rounded-md border border-[#d1d5db] px-3 py-2 text-sm text-[#111827] focus:border-[#4c86c6] focus:outline-none"
                  >
                    <option value="">Select marital status</option>
                    <option value="single">Single</option>
                    <option value="married">Married</option>
                    <option value="divorced">Divorced</option>
                    <option value="widowed">Widowed</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#374151]">
                    Email Address
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleFormChange}
                    placeholder="member@example.com"
                    className="mt-1 w-full rounded-md border border-[#d1d5db] px-3 py-2 text-sm text-[#111827] focus:border-[#4c86c6] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#374151]">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleFormChange}
                    placeholder="+234 800 000 0000"
                    className="mt-1 w-full rounded-md border border-[#d1d5db] px-3 py-2 text-sm text-[#111827] focus:border-[#4c86c6] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#374151]">
                    Date of Birth
                  </label>
                  <input
                    type="date"
                    name="date_of_birth"
                    value={formData.date_of_birth}
                    onChange={handleFormChange}
                    className="mt-1 w-full rounded-md border border-[#d1d5db] px-3 py-2 text-sm text-[#111827] focus:border-[#4c86c6] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#374151]">
                    Member Since
                  </label>
                  <input
                    type="date"
                    name="member_since"
                    value={formData.member_since}
                    onChange={handleFormChange}
                    className="mt-1 w-full rounded-md border border-[#d1d5db] px-3 py-2 text-sm text-[#111827] focus:border-[#4c86c6] focus:outline-none"
                  />
                </div>

                {roles.length > 0 && (
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-[#374151]">
                      Assign Member Role(s)
                    </label>
                    <div className="mt-2 flex flex-wrap gap-2 rounded-md border border-[#d1d5db] bg-[#f9fafb] p-3">
                      {roles.map((r) => {
                        const checked = formData.role_ids.includes(Number(r.id));
                        return (
                          <label
                            key={r.id}
                            title={r.description || r.role_name}
                            className={`inline-flex cursor-pointer items-center gap-2 rounded-md border px-3 py-1.5 text-xs capitalize transition ${
                              checked
                                ? "border-[#4c86c6] bg-[#eef4fb] font-medium text-[#2c5d94]"
                                : "border-[#d1d5db] bg-white text-[#374151] hover:bg-[#f3f4f6]"
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => handleToggleRole(r.id)}
                              className="h-3.5 w-3.5 accent-[#4c86c6]"
                            />
                            <span>{r.role_name}</span>
                          </label>
                        );
                      })}
                    </div>

                    {!formData.selected_profile_id &&
                      !selectedMember?.effectiveUserId && (
                        <div className="mt-3 rounded-md border border-[#e5e7eb] bg-[#f8fafc] p-3">
                          <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-[#1f2937]">
                            <input
                              type="checkbox"
                              name="create_portal_account"
                              checked={formData.create_portal_account}
                              onChange={handleFormChange}
                              className="h-3.5 w-3.5 accent-[#4c86c6]"
                            />
                            <span>
                              Create portal account for this member (required to
                              save roles if email has no profile yet)
                            </span>
                          </label>

                          {formData.create_portal_account && (
                            <div className="mt-2.5">
                              <label className="block text-xs font-medium text-[#374151]">
                                Temporary Login Password *
                              </label>
                              <input
                                type="password"
                                name="temp_password"
                                value={formData.temp_password}
                                onChange={handleFormChange}
                                placeholder="Minimum 6 characters"
                                className="mt-1 w-full rounded-md border border-[#d1d5db] bg-white px-3 py-2 text-sm text-[#111827] focus:border-[#4c86c6] focus:outline-none sm:w-72"
                              />
                            </div>
                          )}
                        </div>
                      )}
                  </div>
                )}

                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-[#374151]">
                    Residential Address
                  </label>
                  <textarea
                    name="address"
                    rows={2}
                    value={formData.address}
                    onChange={handleFormChange}
                    className="mt-1 w-full rounded-md border border-[#d1d5db] px-3 py-2 text-sm text-[#111827] focus:border-[#4c86c6] focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 border-t border-[#e5e7eb] pt-4">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="rounded-md border border-[#d1d5db] bg-white px-4 py-2 text-sm font-medium text-[#374151] hover:bg-[#f9fafb]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-md bg-[#4c86c6] px-4 py-2 text-sm font-medium text-white hover:bg-[#3b73b0] disabled:opacity-50"
                >
                  {saving
                    ? "Saving..."
                    : modalMode === "create"
                    ? "Register Member"
                    : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Member Modal */}
      {modalMode === "view" && selectedMember && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between border-b border-[#e5e7eb] pb-4">
              <div className="flex items-center gap-3">
                {selectedMember.avatarUrl ? (
                  <img
                    src={selectedMember.avatarUrl}
                    alt={selectedMember.fullName}
                    className="h-12 w-12 rounded-full object-cover"
                  />
                ) : (
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#fef3c7] font-semibold text-[#b48a3c]">
                    {selectedMember.initials}
                  </div>
                )}
                <div>
                  <h2 className="font-serif text-xl font-bold text-[#111827]">
                    {selectedMember.fullName}
                  </h2>
                  <p className="text-xs text-[#6b7280]">
                    {selectedMember.membership_number}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={closeModal}
                className="rounded-md px-2.5 py-1 text-sm text-[#6b7280] hover:bg-[#f3f4f6] hover:text-[#111827]"
              >
                ✕
              </button>
            </div>

            <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
              <div>
                <dt className="text-xs text-[#6b7280]">Status</dt>
                <dd className="font-medium capitalize text-[#111827]">
                  {selectedMember.membership_status || "—"}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#6b7280]">Gender</dt>
                <dd className="capitalize text-[#111827]">
                  {selectedMember.gender || "—"}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#6b7280]">Email</dt>
                <dd className="break-all text-[#111827]">
                  {selectedMember.email || "—"}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#6b7280]">Phone</dt>
                <dd className="text-[#111827]">{selectedMember.phone || "—"}</dd>
              </div>
              <div>
                <dt className="text-xs text-[#6b7280]">Date of Birth</dt>
                <dd className="text-[#111827]">
                  {selectedMember.date_of_birth || "—"}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#6b7280]">Marital Status</dt>
                <dd className="capitalize text-[#111827]">
                  {selectedMember.marital_status || "—"}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#6b7280]">Member Since</dt>
                <dd className="text-[#111827]">
                  {selectedMember.member_since || "—"}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#6b7280]">Linked Profile</dt>
                <dd className="text-[#111827]">
                  {selectedMember.effectiveUserId ? "Linked" : "Not linked"}
                </dd>
              </div>
              <div className="col-span-2">
                <dt className="text-xs text-[#6b7280]">Assigned Roles</dt>
                <dd className="mt-1 flex flex-wrap gap-1.5">
                  {selectedMember.memberRoles?.length > 0 ? (
                    selectedMember.memberRoles.map((r) => (
                      <span
                        key={r.id}
                        className="inline-flex items-center rounded-full bg-[#eef4fb] px-2.5 py-0.5 text-xs font-medium capitalize text-[#3b73b0]"
                      >
                        {r.role_name}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-[#6b7280]">
                      No roles assigned
                    </span>
                  )}
                </dd>
              </div>
              <div className="col-span-2">
                <dt className="text-xs text-[#6b7280]">Address</dt>
                <dd className="text-[#111827]">
                  {selectedMember.address || "—"}
                </dd>
              </div>
            </dl>

            <div className="mt-6 flex justify-end gap-3 border-t border-[#e5e7eb] pt-4">
              <button
                type="button"
                onClick={closeModal}
                className="rounded-md border border-[#d1d5db] bg-white px-4 py-2 text-sm font-medium text-[#374151] hover:bg-[#f9fafb]"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => openEditModal(selectedMember)}
                className="rounded-md bg-[#4c86c6] px-4 py-2 text-sm font-medium text-white hover:bg-[#3b73b0]"
              >
                Edit Member
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}