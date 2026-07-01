export default defineEventHandler(async (event) => {
  await requireAdmin(event);

  const id = Number(getRouterParam(event, "id"));

  const arriendosAsociados = await prisma.arriendo.count({ where: { vehiculoId: id } });
  if (arriendosAsociados > 0) {
    throw createError({
      statusCode: 409,
      message: "No se puede eliminar: el vehículo tiene arriendos registrados en su historial",
    });
  }

  await prisma.vehiculo.delete({ where: { id } });

  return { ok: true };
});
