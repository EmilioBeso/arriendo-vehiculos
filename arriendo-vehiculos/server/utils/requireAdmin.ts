import type { H3Event } from "h3";

// exige una sesion activa y que el usuario tenga perfil Administrador
export async function requireAdmin(event: H3Event) {
  const { user } = await requireUserSession(event);

  if (user.perfil !== "Administrador") {
    throw createError({ statusCode: 403, message: "Acceso denegado" });
  }

  return user;
}
