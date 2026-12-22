"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { getPublicSupabaseEnv } from "@/lib/supabase/env";
import { validateFullName, validatePhone } from "@/lib/roles";

function readText(formData, name) {
  return String(formData.get(name) || "").trim();
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function fail(path, message) {
  const [pathname, query = ""] = String(path || "/").split("?");
  const params = new URLSearchParams(query);
  params.set("error", message);
  redirect(`${pathname}?${params.toString()}`);
}

function safeNextPath(value) {
  const next = String(value || "");

  if (next === "/account/reservations") {
    return next;
  }

  if (/^\/events\/[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\/reserve$/i.test(next)) {
    return next;
  }

  return "/account";
}

function ensureConfigured(path) {
  if (!getPublicSupabaseEnv().configured) {
    fail(path, "Supabase is not configured. Add the keys to .env.local and restart the server.");
  }
}

async function siteUrl() {
  const headerStore = await headers();
  const host = headerStore.get("x-forwarded-host") || headerStore.get("host");
  const proto = headerStore.get("x-forwarded-proto") || "http";

  if (host) {
    return `${proto}://${host}`;
  }

  return "http://localhost:3000";
}

export async function signUp(formData) {
  ensureConfigured("/signup");
  const firstName = readText(formData, "firstName");
  const middleName = readText(formData, "middleName");
  const lastName = readText(formData, "lastName");
  const suffix = readText(formData, "suffix");
  const email = readText(formData, "email");
  const password = String(formData.get("password") || "");
  const confirmPassword = String(formData.get("confirmPassword") || "");

  if (!firstName) {
    fail("/signup", "Enter your first name.");
  }

  if (!lastName) {
    fail("/signup", "Enter your last name.");
  }

  // Store the parts as one full name (First Middle Last Suffix).
  const fullName = [firstName, middleName, lastName, suffix].filter(Boolean).join(" ");
  const name = validateFullName(fullName);
  const phone = validatePhone(formData.get("phone"));

  if (!name.ok) {
    fail("/signup", name.message);
  }

  if (!phone.ok) {
    fail("/signup", phone.message);
  }

  if (!phone.value) {
    fail("/signup", "Enter your contact number.");
  }

  if (!isValidEmail(email)) {
    fail("/signup", "Enter a valid email address.");
  }

  if (password.length < 8) {
    fail("/signup", "Password must be at least 8 characters.");
  }

  if (password !== confirmPassword) {
    fail("/signup", "The two passwords do not match.");
  }

  if (formData.get("terms") !== "on") {
    fail("/signup", "Please accept the Terms and Conditions to continue.");
  }

  const supabase = await createClient();
  const origin = await siteUrl();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: `${origin}/auth/confirm`,
      data: { full_name: name.value },
    },
  });

  if (error) {
    fail("/signup", error.message);
  }

  // The database trigger creates the profile (full_name + role=customer). The
  // new account isn't authenticated until it confirms its email, so write the
  // phone with the service-role client.
  if (data?.user?.id && phone.value) {
    try {
      const admin = createAdminClient();
      await admin.from("profiles").update({ phone: phone.value }).eq("id", data.user.id);
    } catch {
      // Non-fatal: the account exists; the phone can be added later in Settings.
    }
  }

  redirect(
    `/login?message=${encodeURIComponent(
      "You have successfully signed up. Please check your email to confirm your account before logging in.",
    )}`,
  );
}

export async function signIn(formData) {
  ensureConfigured("/login");
  const email = readText(formData, "email");
  const password = String(formData.get("password") || "");
  const next = safeNextPath(formData.get("next"));
  const loginPath = next === "/account" ? "/login" : `/login?next=${encodeURIComponent(next)}`;

  if (!isValidEmail(email) || !password) {
    fail(loginPath, "Enter your email and password.");
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    fail(loginPath, error.message);
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("is_active")
    .eq("id", data.user.id)
    .maybeSingle();

  // A missing profile row (migration not run yet) is allowed through; requireRole explains it later.
  if (profile && !profile.is_active) {
    await supabase.auth.signOut();
    fail(loginPath, "This account is inactive. Please contact an administrator.");
  }

  redirect(next);
}

export async function signOut() {
  ensureConfigured("/");
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}

export async function requestPasswordReset(formData) {
  ensureConfigured("/forgot-password");
  const email = readText(formData, "email");

  if (!isValidEmail(email)) {
    fail("/forgot-password", "Enter a valid email address.");
  }

  const supabase = await createClient();
  const origin = await siteUrl();
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${origin}/auth/confirm?type=recovery`,
  });

  if (error) {
    fail("/forgot-password", error.message);
  }

  redirect(
    `/forgot-password?message=${encodeURIComponent("If that email has an account, a reset link is on its way.")}`,
  );
}

export async function updatePassword(formData) {
  ensureConfigured("/reset-password");
  const password = String(formData.get("password") || "");
  const confirmPassword = String(formData.get("confirmPassword") || "");

  if (password.length < 8) {
    fail("/reset-password", "Password must be at least 8 characters.");
  }

  if (password !== confirmPassword) {
    fail("/reset-password", "The two passwords do not match.");
  }

  const supabase = await createClient();
  const { data, error: userError } = await supabase.auth.getUser();

  if (userError || !data.user) {
    fail("/forgot-password", "Open the reset link from your email, then choose a new password.");
  }

  const { error } = await supabase.auth.updateUser({ password });

  if (error) {
    fail("/reset-password", error.message);
  }

  redirect(`/account?message=${encodeURIComponent("Your password was updated.")}`);
}