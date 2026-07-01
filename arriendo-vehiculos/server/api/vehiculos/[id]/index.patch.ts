export default defineEventHandler(async (event) => {
  // edita un vehículo en la base de datos (solo para administradores)
  await requireAdmin(event);

  const id = Number(getRouterParam(event, "id"));
  const { patente, marca, modelo, foto, tipoId } = await readBody(event);

  if (!patente || !marca || !modelo || !foto || tipoId === undefined) {
    throw createError({ statusCode: 400, message: "Todos los campos son obligatorios" });
  }

  const patenteNormalizada = patente.trim().toUpperCase();

  const duplicado = await prisma.vehiculo.findFirst({
    where: { patente: patenteNormalizada, NOT: { id } },
  });
  if (duplicado) {
    throw createError({ statusCode: 409, message: "Ya existe un vehículo registrado con esa patente" });
  }

  await prisma.vehiculo.update({
    where: { id },
    data: {
      patente: patenteNormalizada,
      marca: marca.trim(),
      modelo: modelo.trim(),
      foto,
      tipoId: Number(tipoId),
    },
  });

  return { ok: true };
});
