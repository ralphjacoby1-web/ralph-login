import type { LoginState } from "./types";

/** Cualquier cliente de Supabase (no hace falta que el paquete dependa de Supabase). */
type SupabaseLike = {
  auth: {
    signInWithPassword(credentials: { email: string; password: string }): Promise<{ error: unknown }>;
  };
};

export type SupabaseLoginMessages = { missing: string; invalid: string };

const defaultMessages: SupabaseLoginMessages = {
  missing: "Completá email y contraseña.",
  invalid: "Email o contraseña incorrectos.",
};

/**
 * Lee `email` y `password` del formulario y entra con Supabase.
 * Devuelve `null` si entró bien (ahí hacés `redirect(...)`), o el error para mostrar.
 */
export async function signInWithSupabase(
  supabase: SupabaseLike,
  formData: FormData,
  messages: Partial<SupabaseLoginMessages> = {},
): Promise<LoginState> {
  const m = { ...defaultMessages, ...messages };
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  if (!email || !password) return { error: m.missing };
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  return error ? { error: m.invalid } : null;
}

export type UsernameLoginOptions = {
  /** Dominio del email interno, por ejemplo "mi-territorio.local". */
  domain: string;
  messages?: Partial<SupabaseLoginMessages>;
};

const defaultUsernameMessages: SupabaseLoginMessages = {
  missing: "Completá usuario y contraseña.",
  invalid: "Usuario o contraseña incorrectos.",
};

/**
 * Convierte un nombre de usuario en el email interno que se guarda en Supabase Auth
 * ("Juan.Perez " → "juan.perez@dominio"). Usá la misma función al crear los usuarios.
 */
export function usernameToEmail(username: string, domain: string): string {
  return `${username.trim().toLowerCase()}@${domain}`;
}

/**
 * Igual que `signInWithSupabase`, pero lee `username` del formulario (para usar con
 * `identifier="username"`) y entra con el email interno `usuario@domain`.
 */
export async function signInWithUsername(
  supabase: SupabaseLike,
  formData: FormData,
  { domain, messages = {} }: UsernameLoginOptions,
): Promise<LoginState> {
  const m = { ...defaultUsernameMessages, ...messages };
  const username = String(formData.get("username") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  if (!username || !password) return { error: m.missing };
  if (/[\s@]/.test(username)) return { error: m.invalid };
  const { error } = await supabase.auth.signInWithPassword({
    email: usernameToEmail(username, domain),
    password,
  });
  return error ? { error: m.invalid } : null;
}
