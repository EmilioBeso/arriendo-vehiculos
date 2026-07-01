export default defineEventHandler(async (event) => {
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
