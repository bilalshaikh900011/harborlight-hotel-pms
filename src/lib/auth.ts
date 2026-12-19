import { supabase } from "@/integrations/supabase/client";

export type AppRole = "admin" | "front_office" | "cashier" | "housekeeping" | "manager" | "viewer";

export interface AuthUser {
  id: string;
  email: string;
  displayName: string;
  locale: "en" | "ur";
  roles: AppRole[];
}

/**
 * Serializable authentication snapshot only.
 * Do not place callbacks/functions in route beforeLoad data: TanStack Start
 * serializes that data across the server/client boundary during SSR.
 */
export interface AuthState {
  isAuthenticated: boolean;
  user: AuthUser | null;
}

const rolePermissions: Record<AppRole, string[]> = {
  admin: ["*"],
  manager: ["operations:read", "reports:read", "configuration:manage"],
  front_office: ["operations:read", "reservations:manage", "reports:read"],
  cashier: ["operations:read", "folios:manage", "reports:read"],
  housekeeping: ["operations:read", "housekeeping:manage"],
  viewer: ["operations:read"],
};

export function hasRole(user: AuthUser | null, role: AppRole): boolean {
  return user?.roles.includes(role) ?? false;
}

export function hasAnyRole(user: AuthUser | null, requested: AppRole[]): boolean {
  return requested.some((role) => hasRole(user, role));
}

export function hasPermission(user: AuthUser | null, permission: string): boolean {
  return (user?.roles ?? []).some((role) => {
    const permissions = rolePermissions[role];
    return permissions.includes("*") || permissions.includes(permission);
  });
}

export async function loginWithPassword(email: string, password: string): Promise<void> {
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
}

export async function logoutFromSupabase(): Promise<void> {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

export const anonymousAuth: AuthState = {
  isAuthenticated: false,
  user: null,
};

export async function resolveAuth(): Promise<AuthState> {
  const { data: sessionData } = await supabase.auth.getSession();
  if (!sessionData.session) return anonymousAuth;

  // Re-validate the user with Cloud Auth instead of trusting browser session state.
  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError || !userData.user) return anonymousAuth;

  const userId = userData.user.id;
  const [profileResult, rolesResult] = await Promise.all([
    supabase.from("profiles").select("display_name, locale").eq("id", userId).maybeSingle(),
    supabase.from("user_roles").select("role").eq("user_id", userId),
  ]);

  const email = userData.user.email ?? "";
  const profile = profileResult.data;
  const roles = (rolesResult.data ?? []).map((row) => row.role as AppRole);

  return {
    isAuthenticated: true,
    user: {
      id: userId,
      email,
      displayName: profile?.display_name ?? email.split("@")[0] ?? "Staff member",
      locale: profile?.locale === "ur" ? "ur" : "en",
      roles,
    },
  };
}
