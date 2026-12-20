import { describe, expect, it, vi } from "vitest";
import { signInWithSupabase, signInWithUsername, usernameToEmail } from "../src/supabase";

function form(email: string, password: string) {
  const f = new FormData();
  f.set("email", email);
  f.set("password", password);
  return f;
}

describe("signInWithSupabase", () => {
  it("pide completar los campos sin llamar a Supabase", async () => {
    const signInWithPassword = vi.fn();
    const result = await signInWithSupabase({ auth: { signInWithPassword } }, form(" ", ""));
    expect(result).toEqual({ error: "Completá email y contraseña." });
    expect(signInWithPassword).not.toHaveBeenCalled();
  });

  it("devuelve null si entra bien, con el email sin espacios", async () => {
    const signInWithPassword = vi.fn().mockResolvedValue({ error: null });
    const result = await signInWithSupabase({ auth: { signInWithPassword } }, form(" ana@x.com ", "clave"));
    expect(result).toBeNull();
    expect(signInWithPassword).toHaveBeenCalledWith({ email: "ana@x.com", password: "clave" });
  });

  it("muestra el mensaje de error (personalizable) si falla", async () => {
    const signInWithPassword = vi.fn().mockResolvedValue({ error: new Error("x") });
    const result = await signInWithSupabase({ auth: { signInWithPassword } }, form("a@b.c", "mal"), {
      invalid: "No.",
    });
    expect(result).toEqual({ error: "No." });
  });
});

function userForm(username: string, password: string) {
  const f = new FormData();
  f.set("username", username);
  f.set("password", password);
  return f;
}

describe("signInWithUsername", () => {
  it("arma el email interno en minúsculas y sin espacios", async () => {
    const signInWithPassword = vi.fn().mockResolvedValue({ error: null });
    const result = await signInWithUsername({ auth: { signInWithPassword } }, userForm(" Juan.Perez ", "clave"), {
      domain: "mi-app.local",
    });
    expect(result).toBeNull();
    expect(signInWithPassword).toHaveBeenCalledWith({ email: "juan.perez@mi-app.local", password: "clave" });
  });

  it("pide completar los campos sin llamar a Supabase", async () => {
    const signInWithPassword = vi.fn();
    const result = await signInWithUsername({ auth: { signInWithPassword } }, userForm("", ""), { domain: "x" });
    expect(result).toEqual({ error: "Completá usuario y contraseña." });
    expect(signInWithPassword).not.toHaveBeenCalled();
  });

  it("rechaza usuarios con @ o espacios sin llamar a Supabase", async () => {
    const signInWithPassword = vi.fn();
    const result = await signInWithUsername({ auth: { signInWithPassword } }, userForm("a@b.c", "clave"), {
      domain: "x",
    });
    expect(result).toEqual({ error: "Usuario o contraseña incorrectos." });
    expect(signInWithPassword).not.toHaveBeenCalled();
  });

  it("muestra el error si Supabase falla", async () => {
    const signInWithPassword = vi.fn().mockResolvedValue({ error: new Error("x") });
    const result = await signInWithUsername({ auth: { signInWithPassword } }, userForm("ana", "mal"), { domain: "x" });
    expect(result).toEqual({ error: "Usuario o contraseña incorrectos." });
  });
});

describe("usernameToEmail", () => {
  it("normaliza el nombre", () => {
    expect(usernameToEmail("  Ana ", "d.local")).toBe("ana@d.local");
  });
});
