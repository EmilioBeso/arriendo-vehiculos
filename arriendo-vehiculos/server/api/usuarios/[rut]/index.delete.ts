export default defineEventHandler(async (event) => {
  // elimina un usuario de la base de datos asegurando que no sea el mismo administrador que está haciendo la solicitud (solo para administradores)
  const admin = await requireAdmin(event);

  const rut = getRouterParam(event, "rut");

  // un administrador no puede borrar su propia cuenta
  if (rut === admin.rut) {
    throw createError({ statusCode: 400, message: "No puedes eliminar tu propia cuenta" });
  }

  await prisma.usuario.delete({
    where: { rut },
  });

  return { ok: true };
});
