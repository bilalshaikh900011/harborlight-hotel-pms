import { supabase } from "@/integrations/supabase/client";

export type AppRole = "admin" | "front_office" | "cashier" | "housekeeping" | "manager" | "viewer";

export interface AuthUser {
  id: string;
  email: string;
  displayName: string;
  locale: "en" | "ur";
  roles: AppRole[];
}

export interface AuthState {
  isAuthenticated: boolean;
  user: AuthUser | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  hasRole: (role: AppRole) => boolean;
  hasAnyRole: (roles: AppRole[]) => boolean;
  hasPermission: (permission: string) => boolean;
}

const rolePermissions: Record<AppRole, string[]> = {
  admin: ["*"],
  manager: ["operations:read", "reports:read", "configuration:manage"],
  front_office: ["operations:read", "reservations:manage", "reports:read"],
  cashier: ["operations:read", "folios:manage", "reports:read"],
  housekeeping: ["operations:read", "housekeeping:manage"],
  viewer: ["operations:read"],
};

function makeAuthState(user: AuthUser | null): AuthState {
  const roles = user?.roles ?? [];
  return {
    isAuthenticated: user !== null,
    user,
    login: async (email, password) => {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
    },
    logout: async () => {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
    },
    hasRole: (role) => roles.includes(role),
    hasAnyRole: (requested) => requested.some((role) => roles.includes(role)),
    hasPermission: (permission) =>
      roles.some((role) => {
        const permissions = rolePermissions[role];
        return permissions.includes("*") || permissions.includes(permission);
      }),
  };
}

export const anonymousAuth = makeAuthState(null);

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
  const roles = (rolesResult.data ?? []).map((row) => row.role);

  return makeAuthState({
    id: userId,
    email,
    displayName: profile?.display_name ?? email.split("@")[0] ?? "Staff member",
    locale: profile?.locale === "ur" ? "ur" : "en",
    roles,
  });
}
