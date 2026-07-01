export default defineEventHandler(async (event) => {
  // edita el nombre completo de un usuario en la base de datos (solo para administradores)
  await requireAdmin(event);

  const rut = getRouterParam(event, "rut");
  const { nombreCompleto } = await readBody(event);

  if (!nombreCompleto) {
    throw createError({ statusCode: 400, message: "El nombre completo es obligatorio" });
  }

  await prisma.usuario.update({
    data: { nombreCompleto: nombreCompleto.trim() },
    where: { rut },
  });

  return { ok: true };
});
