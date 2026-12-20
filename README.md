# ralph-login

La pantalla de login del calendario de reservas, lista para usar en cualquier proyecto
Next.js (o React 19): formulario oscuro a la izquierda, logo arriba y una imagen a la derecha.
Todo se cambia con opciones: logo, textos, imagen, colores y cómo se hace el login.

No necesita Tailwind ni Supabase (trae una ayudita opcional para Supabase).

## Instalar en otro proyecto

```bash
npm install github:ralphjacoby1-web/ralph-login#v1.1.0
```

Cambiá `v1.1.0` por la versión que quieras. Sin `#vX.Y.Z` instala lo último de `main`.

Si el repo es privado, la máquina que instala (tu compu, Vercel) necesita acceso a GitHub.
En Vercel eso se resuelve haciendo público este repo o con un token en la variable de
entorno de npm.

En **Next.js**, agregá esta línea en `next.config.ts` (el paquete viene en TypeScript). En **Vite** no hace falta nada más:

```ts
const nextConfig = {
  transpilePackages: ["ralph-login"],
};
```

## Usarlo

`app/login/page.tsx`:

```tsx
import { LoginScreen, RMonogram } from "ralph-login";
import arte from "ralph-login/login-art.png"; // o tu propia imagen
import "ralph-login/styles.css";
import { login } from "./actions";

export default function LoginPage() {
  return (
    <LoginScreen
      action={login}
      logo={<RMonogram title="Mi app" />}   // o <img src="/logo.svg" alt="" />
      title="¡Hola de nuevo!"
      subtitle="Lo que hace tu app, en una línea."
      image={arte}                          // o "/mi-imagen.png", o null para sacarla
      footer={["Mi app", "Algo más"]}
    />
  );
}
```

`app/login/actions.ts` (con Supabase):

```ts
"use server";

import { redirect } from "next/navigation";
import { signInWithSupabase } from "ralph-login/supabase";
import type { LoginState } from "ralph-login";
import { createClient } from "@/lib/supabase/server";

export async function login(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const result = await signInWithSupabase(await createClient(), formData);
  if (result) return result; // muestra el error en la pantalla
  redirect("/inicio");
}
```

### En Vite (sin servidor)

La `action` corre en el navegador con el cliente de Supabase de siempre:

```tsx
import { LoginScreen, type LoginState } from "ralph-login";
import { signInWithSupabase } from "ralph-login/supabase";
import "ralph-login/styles.css";
import { supabase } from "./supabase";

async function login(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const result = await signInWithSupabase(supabase, formData);
  if (!result) navigate("/inicio"); // tu router
  return result;
}

<LoginScreen action={login} />;
```

### Entrar con nombre de usuario (sin email)

Con `identifier="username"` el campo acepta un nombre de usuario (no pide @) y el formulario
manda `username` en vez de `email`. Supabase igual necesita un email, así que cada usuario se
guarda con un email interno `usuario@tu-dominio` (no tiene que existir de verdad):

```tsx
<LoginScreen action={login} identifier="username" />
```

```ts
import { signInWithUsername } from "ralph-login/supabase";

const result = await signInWithUsername(supabase, formData, { domain: "mi-app.local" });
```

Al crear los usuarios en Supabase usá `usernameToEmail("juan.perez", "mi-app.local")` para
armar el mismo email.

Sin Supabase, `action` es cualquier función que reciba el formulario (`email` y `password`)
y devuelva `null` si entró bien o `{ error: "mensaje" }` si no.

## Opciones

| Opción | Qué hace |
| --- | --- |
| `action` | La función que hace el login (obligatoria). |
| `identifier` | `"email"` (por defecto) o `"username"` para entrar con nombre de usuario. |
| `logo` | Lo que va arriba. Toma el color `theme.logo`. |
| `title`, `subtitle` | Textos de arriba. |
| `image` | Imagen del panel derecho (solo en pantallas grandes). `null` la saca. |
| `imageRendering` | `"pixelated"` (por defecto, para imágenes tipo pixel) o `"auto"` para fotos. |
| `footer` | Lista de textitos del pie. |
| `belowForm` | Algo debajo del botón, por ejemplo un link "¿Olvidaste tu contraseña?". |
| `labels` | Textos del formulario: `emailPlaceholder`, `usernamePlaceholder`, `passwordPlaceholder`, `submit`, `submitting`… |
| `theme` | Colores: `background`, `foreground`, `muted`, `subtle`, `logo`, `border`, `inputBackground`, `inputBorder`, `inputFocusBorder`, `buttonBackground`, `buttonHover`, `buttonText`, `error`. |

Ejemplo de tema claro:

```tsx
<LoginScreen
  action={login}
  theme={{
    background: "#ffffff", foreground: "#111111", muted: "#555555", subtle: "#888888",
    logo: "#111111", border: "#e5e5e5", inputBackground: "#fafafa", inputBorder: "#d4d4d4",
    inputFocusBorder: "#737373", buttonBackground: "#111111", buttonHover: "#333333",
    buttonText: "#ffffff",
  }}
/>
```

La letra es la del proyecto (el paquete usa `font-family: inherit`).

## Publicar una versión nueva

1. Hacé el cambio en una rama y abrí un PR. GitHub corre las pruebas (`npm test`) y el chequeo de tipos.
2. Subí el número de `version` en `package.json`.
3. Al mergear a `main`, GitHub crea solo el tag `vX.Y.Z`.

Los proyectos que lo usan se actualizan cambiando el tag en su `package.json` y corriendo `npm install`.
