export default defineEventHandler(async (event) => {
  await requireAdmin(event);
  // crea un vehículo en la base de datos (solo para administradores)

  const { patente, marca, modelo, foto, tipoId } = await readBody(event);
// validar que todos los campos del vehículo estén presentes
  if (!patente||!marca||!modelo||!foto||tipoId === undefined) {
    throw createError({ statusCode: 400, message: "Todos los campos son obligatorios" });
  }

  const patenteNormalizada = patente.trim().toUpperCase();

  const existente = await prisma.vehiculo.findUnique({ where: { patente: patenteNormalizada } });
  if (existente) {
    throw createError({ statusCode: 409, message: "Ya existe un vehículo registrado con esa patente" });
  }

  await prisma.vehiculo.create({
    data: {
      patente: patenteNormalizada,
      marca: marca.trim(),
      modelo: modelo.trim(),
      foto,
      tipoId: Number(tipoId),
      estado: "disponible",
    },
  });

  return { ok: true };
});
