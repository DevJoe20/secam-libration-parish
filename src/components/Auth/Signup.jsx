"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, AlertCircle } from "lucide-react";
import { supabase } from "@/lib/supabase";

const MEMBER_ROLE_ID = 5;

export default function SignUp({ onClose, redirectTo = "/" }) {
  const router = useRouter();

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [firstNameError, setFirstNameError] = useState("");
  const [lastNameError, setLastNameError] = useState("");
  const [emailError, setEmailError] = useState("");
  const [phoneError, setPhoneError] = useState("");
  const [formError, setFormError] = useState("");
  const [infoMessage, setInfoMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const validateRequired = (value, label) => {
    if (!value.trim()) {
      return `${label} is required.`;
    }
    return "";
  };

  const validateEmail = (value) => {
    const trimmed = value.trim();
    if (!trimmed) {
      return "Enter an email address like example@mysite.com.";
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmed)) {
      return "Enter an email address like example@mysite.com.";
    }
    return "";
  };

  const validatePhone = (value) => {
    const trimmed = value.trim();
    if (!trimmed) {
      return "Phone number is required.";
    }
    // Allows +, spaces, dashes, parentheses, and 7-15 digits
    const digitsOnly = trimmed.replace(/\D/g, "");
    if (digitsOnly.length < 7 || digitsOnly.length > 15) {
      return "Enter a valid phone number.";
    }
    return "";
  };

  const handleEmailChange = (e) => {
    const value = e.target.value;
    setEmail(value);
    if (emailError) {
      setEmailError(validateEmail(value));
    }
    if (formError) setFormError("");
  };

  const assignMemberProfile = async (userId, profileData) => {
    let resolvedRoleId = MEMBER_ROLE_ID;
    const { data: roleRow } = await supabase
      .from("roles")
      .select("id")
      .eq("role_name", "member")
      .maybeSingle();

    if (roleRow?.id) {
      resolvedRoleId = roleRow.id;
    }

    // 1. Upsert profile with first_name, last_name, email, phone, and member role_id
    const { error: profileError } = await supabase.from("profiles").upsert(
      {
        id: userId,
        first_name: profileData.first_name,
        last_name: profileData.last_name,
        email: profileData.email,
        phone: profileData.phone,
        role_id: resolvedRoleId,
      },
      { onConflict: "id" }
    );

    if (profileError) {
      console.error("Profile upsert error:", profileError);
    }

    // 2. Assign member role in user_roles
    const { error: userRoleError } = await supabase.from("user_roles").upsert(
      {
        user_id: userId,
        role_id: resolvedRoleId,
        assigned_by: userId,
      },
      { onConflict: "user_id,role_id" }
    );

    if (userRoleError) {
      console.error("user_roles upsert error:", userRoleError);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");
    setInfoMessage("");

    const fnErr = validateRequired(firstName, "First name");
    const lnErr = validateRequired(lastName, "Last name");
    const emErr = validateEmail(email);
    const phErr = validatePhone(phone);

    setFirstNameError(fnErr);
    setLastNameError(lnErr);
    setEmailError(emErr);
    setPhoneError(phErr);

    if (fnErr || lnErr || emErr || phErr) return;

    if (!password || password.length < 6) {
      setFormError("Password must be at least 6 characters.");
      return;
    }

    setLoading(true);
    try {
      const cleanProfile = {
        first_name: firstName.trim(),
        last_name: lastName.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim(),
      };

      const { data, error } = await supabase.auth.signUp({
        email: cleanProfile.email,
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback`,
          data: {
            first_name: cleanProfile.first_name,
            last_name: cleanProfile.last_name,
            phone: cleanProfile.phone,
            role_id: MEMBER_ROLE_ID,
            role_name: "member",
          },
        },
      });

      if (error) {
        setFormError(error.message);
        return;
      }

      if (data?.user) {
        if (data.session) {
          await assignMemberProfile(data.user.id, cleanProfile);
          router.push(redirectTo);
          router.refresh();
        } else {
          setInfoMessage(
            "Check your email to confirm your account. Your profile and member role will be finalized upon confirmation."
          );
        }
      }
    } catch {
      setFormError(
        "Something went wrong while creating your account. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const renderFieldError = (id, message) =>
    message ? (
      <p
        id={id}
        role="alert"
        className="mt-1.5 flex items-center gap-1.5 text-[14px] text-[#d93025]"
      >
        <AlertCircle className="h-4 w-4 shrink-0 fill-[#d93025] text-white" />
        <span>{message}</span>
      </p>
    ) : null;

  return (
    <div className="relative mx-auto w-full max-w-[460px] bg-white px-6 py-8 text-[16px] text-[#1f1f1f] sm:px-10">
      {/* Top-right close button */}
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Close sign up"
          className="absolute right-4 top-4 p-1 text-[#222] transition hover:opacity-70"
        >
          <span className="text-2xl leading-none">&times;</span>
        </button>
      )}

      {/* Title */}
      <h1 className="text-center font-serif text-[40px] font-normal tracking-tight text-[#1a1a1a]">
        Sign Up
      </h1>

      {/* Login link */}
      <p className="mt-2 text-center text-[15px] text-[#333]">
        Already have an account?{" "}
        <Link
          href="/auth/signin"
          className="underline underline-offset-2 hover:text-black"
        >
          Log In
        </Link>
      </p>

      <form onSubmit={handleSubmit} noValidate className="mt-7 space-y-4">
        {/* First Name & Last Name */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="signup-first-name"
              className="mb-1.5 block text-[15px] text-[#333]"
            >
              First Name
            </label>
            <input
              id="signup-first-name"
              name="first_name"
              type="text"
              autoComplete="given-name"
              value={firstName}
              onChange={(e) => {
                setFirstName(e.target.value);
                if (firstNameError) {
                  setFirstNameError(validateRequired(e.target.value, "First name"));
                }
                if (formError) setFormError("");
              }}
              onBlur={() =>
                setFirstNameError(validateRequired(firstName, "First name"))
              }
              aria-invalid={Boolean(firstNameError)}
              aria-describedby={
                firstNameError ? "signup-first-name-error" : undefined
              }
              className={`h-[44px] w-full border bg-white px-3.5 text-[16px] text-[#1a1a1a] outline-none transition ${
                firstNameError
                  ? "border-[#d93025] focus:border-[#d93025]"
                  : "border-[#9e9e9e] focus:border-[#1a1a1a]"
              }`}
            />
            {renderFieldError("signup-first-name-error", firstNameError)}
          </div>

          <div>
            <label
              htmlFor="signup-last-name"
              className="mb-1.5 block text-[15px] text-[#333]"
            >
              Last Name
            </label>
            <input
              id="signup-last-name"
              name="last_name"
              type="text"
              autoComplete="family-name"
              value={lastName}
              onChange={(e) => {
                setLastName(e.target.value);
                if (lastNameError) {
                  setLastNameError(validateRequired(e.target.value, "Last name"));
                }
                if (formError) setFormError("");
              }}
              onBlur={() =>
                setLastNameError(validateRequired(lastName, "Last name"))
              }
              aria-invalid={Boolean(lastNameError)}
              aria-describedby={
                lastNameError ? "signup-last-name-error" : undefined
              }
              className={`h-[44px] w-full border bg-white px-3.5 text-[16px] text-[#1a1a1a] outline-none transition ${
                lastNameError
                  ? "border-[#d93025] focus:border-[#d93025]"
                  : "border-[#9e9e9e] focus:border-[#1a1a1a]"
              }`}
            />
            {renderFieldError("signup-last-name-error", lastNameError)}
          </div>
        </div>

        {/* Email Field */}
        <div>
          <label
            htmlFor="signup-email"
            className="mb-1.5 block text-[15px] text-[#333]"
          >
            Email
          </label>
          <input
            id="signup-email"
            name="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={handleEmailChange}
            onBlur={() => setEmailError(validateEmail(email))}
            aria-invalid={Boolean(emailError)}
            aria-describedby={emailError ? "signup-email-error" : undefined}
            className={`h-[44px] w-full border bg-white px-3.5 text-[16px] text-[#1a1a1a] outline-none transition ${
              emailError
                ? "border-[#d93025] focus:border-[#d93025]"
                : "border-[#9e9e9e] focus:border-[#1a1a1a]"
            }`}
          />
          {renderFieldError("signup-email-error", emailError)}
        </div>

        {/* Phone Field */}
        <div>
          <label
            htmlFor="signup-phone"
            className="mb-1.5 block text-[15px] text-[#333]"
          >
            Phone
          </label>
          <input
            id="signup-phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            value={phone}
            onChange={(e) => {
              setPhone(e.target.value);
              if (phoneError) {
                setPhoneError(validatePhone(e.target.value));
              }
              if (formError) setFormError("");
            }}
            onBlur={() => setPhoneError(validatePhone(phone))}
            aria-invalid={Boolean(phoneError)}
            aria-describedby={phoneError ? "signup-phone-error" : undefined}
            className={`h-[44px] w-full border bg-white px-3.5 text-[16px] text-[#1a1a1a] outline-none transition ${
              phoneError
                ? "border-[#d93025] focus:border-[#d93025]"
                : "border-[#9e9e9e] focus:border-[#1a1a1a]"
            }`}
          />
          {renderFieldError("signup-phone-error", phoneError)}
        </div>

        {/* Password Field */}
        <div>
          <label
            htmlFor="signup-password"
            className="mb-1.5 block text-[15px] text-[#333]"
          >
            Password
          </label>
          <div className="relative">
            <input
              id="signup-password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (formError) setFormError("");
              }}
              className="h-[44px] w-full border border-[#9e9e9e] bg-white px-3.5 pr-11 text-[16px] text-[#1a1a1a] outline-none transition focus:border-[#1a1a1a]"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#666] hover:text-[#1a1a1a]"
            >
              {showPassword ? (
                <EyeOff className="h-5 w-5" />
              ) : (
                <Eye className="h-5 w-5" />
              )}
            </button>
          </div>
        </div>

        {/* Error / Info Feedback */}
        {formError && (
          <p role="alert" className="text-[14px] text-[#d93025]">
            {formError}
          </p>
        )}
        {infoMessage && (
          <p className="border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-[14px] text-emerald-800">
            {infoMessage}
          </p>
        )}

        {/* Submit Button */}
        <button
          type="submit"
          disabled={loading}
          className="h-[46px] w-full bg-[#8c6b1f] text-[16px] font-medium text-white transition hover:bg-[#785b18] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? "Signing Up..." : "Sign Up"}
        </button>
      </form>

      {/* Footer note */}
      <p className="mt-5 text-[13.5px] leading-[1.5] text-[#444]">
        Your profile will be set to public automatically when you sign up. You
        can change this later in your profile settings.
      </p>
    </div>
  );
}