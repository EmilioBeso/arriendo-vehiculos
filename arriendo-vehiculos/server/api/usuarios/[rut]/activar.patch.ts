export default defineEventHandler(async (event) => {
  // activa o desactiva un usuario en la base de datos (solo para administradores)
  await requireAdmin(event);

  const rut = getRouterParam(event, "rut");

  const usuario = await prisma.usuario.findUnique({ where: { rut } });
  if (!usuario) {
    throw createError({ statusCode: 404, message: "Usuario no encontrado" });
  }

  await prisma.usuario.update({
    data: { activo: !usuario.activo },
    where: { rut },
  });

  return { ok: true };
});
