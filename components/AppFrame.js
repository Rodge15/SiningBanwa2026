import { AdminSidebar } from "@/components/AdminSidebar";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { getCurrentProfile } from "@/lib/auth";
import { countPendingPayments } from "@/lib/paymentQueries";
import { ADMISSION_ROLES, EVENT_MANAGER_ROLES } from "@/lib/roles";
import { getPublicSupabaseEnv } from "@/lib/supabase/env";

// Administrators, staff, and venue personnel get the sidebar layout; customers
// and guests keep the top header. The sidebar shows role-specific links (see
// AdminSidebar).
export async function AppFrame({ children }) {
  let role = null;

  if (getPublicSupabaseEnv().configured) {
    try {
      const { profile } = await getCurrentProfile();
      if (profile?.is_active && ADMISSION_ROLES.includes(profile.role)) {
        role = profile.role;
      }
    } catch {
      role = null;
    }
  }

  if (role) {
    // Only roles that see the payments link need its waiting count.
    let pendingPayments = 0;
    if (EVENT_MANAGER_ROLES.includes(role)) {
      try {
        pendingPayments = await countPendingPayments();
      } catch {
        pendingPayments = 0;
      }
    }

    return (
      <div className="flex min-h-screen flex-col md:flex-row">
        <AdminSidebar role={role} pendingPayments={pendingPayments} />
        <div className="flex min-w-0 flex-1 flex-col">
          <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 md:px-8">{children}</main>
          <SiteFooter />
        </div>
      </div>
    );
  }

  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8">{children}</main>
      <SiteFooter />
    </>
  );
}