export default defineEventHandler(async (event) => {
  // cambia el perfil de un usuario en la base de datos (solo para administradores)
  await requireAdmin(event);

  const rut = getRouterParam(event, "rut");
  const { perfilId } = await readBody(event);

  if (perfilId === undefined) {
    throw createError({ statusCode: 400, message: "Debe indicar el perfil" });
  }

  await prisma.usuario.update({
    data: { perfilId: Number(perfilId) },
    where: { rut },
  });

  return { ok: true };
});
