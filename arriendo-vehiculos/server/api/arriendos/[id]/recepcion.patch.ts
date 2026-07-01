export default defineEventHandler(async (event) => {
  // registra la recepción de un arriendo en la base de datos (y cambia el vehiculo a disponible)
  await requireUserSession(event);

  const id = Number(getRouterParam(event, "id"));
  const { fechaHoraRecepcion, fotoRecepcion } = await readBody(event);

  if (!fechaHoraRecepcion || !fotoRecepcion) {
    throw createError({ statusCode: 400, message: "Debe indicar la fecha/hora y la fotografía de recepción" });
  }

  const fecha = new Date(fechaHoraRecepcion);
  if (isNaN(fecha.getTime())) {
    throw createError({ statusCode: 400, message: "La fecha/hora ingresada no es válida" });
  }

  const arriendo = await prisma.arriendo.findUnique({ where: { id } });
  if (!arriendo) {
    throw createError({ statusCode: 404, message: "Arriendo no encontrado" });
  }
  if (!arriendo.fechaHoraEntrega) {
    throw createError({ statusCode: 409, message: "No se puede registrar la devolución sin haber registrado la entrega" });
  }
  if (arriendo.fechaHoraRecepcion) {
    throw createError({ statusCode: 409, message: "Este arriendo ya registra una devolución" });
  }

  await prisma.$transaction([
    prisma.arriendo.update({
      where: { id },
      data: {
        fechaHoraRecepcion: fecha,
        fotoRecepcion,
      },
    }),
    prisma.vehiculo.update({
      where: { id: arriendo.vehiculoId },
      data: { estado: "disponible" },
    }),
  ]);

  return { ok: true };
});
