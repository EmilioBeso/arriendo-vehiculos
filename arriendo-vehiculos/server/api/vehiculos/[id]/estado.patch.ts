const ESTADOS_VALIDOS = ["disponible", "arrendado", "en mantenimiento", "de baja"];
// cambia el estado de un vehículo en la base de datos (ejecutivo o administrador)
export default defineEventHandler(async (event) => {
  await requireUserSession(event); // ejecutivo o administrador

  const id = Number(getRouterParam(event, "id"));
  const { estado } = await readBody(event);

  if (!estado || !ESTADOS_VALIDOS.includes(estado)) {
    throw createError({ statusCode: 400, message: "El estado indicado no es válido" });
  }

  await prisma.vehiculo.update({
    where: { id },
    data: { estado },
  });

  return { ok: true };
});
