export default defineEventHandler(async (event) => {
  // elimina un tipo de vehículo asegurando que no existan vehículos asociados a este tipo (solo para administradores)
  await requireAdmin(event);

  const id = Number(getRouterParam(event, "id"));

  const vehiculosAsociados = await prisma.vehiculo.count({ where: { tipoId: id } });
  if (vehiculosAsociados > 0) {
    throw createError({
      statusCode: 409,
      message: "No se puede eliminar: existen vehículos registrados con este tipo",
    });
  }

  await prisma.tipo.delete({ where: { id } });

  return { ok: true };
});
