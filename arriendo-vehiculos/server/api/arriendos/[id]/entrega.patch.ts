export default defineEventHandler(async (event) => {
  // registra la entrega de un arriendo en la base de datos
  await requireUserSession(event);

  const id = Number(getRouterParam(event, "id"));
  const { fechaHoraEntrega, fotoEntrega } = await readBody(event);

  if (!fechaHoraEntrega || !fotoEntrega) {
    throw createError({ statusCode: 400, message: "Debe indicar la fecha/hora y la fotografía de entrega" });
  }

  const fecha = new Date(fechaHoraEntrega);
  if (isNaN(fecha.getTime())) {
    throw createError({ statusCode: 400, message: "La fecha/hora ingresada no es válida" });
  }

  const arriendo = await prisma.arriendo.findUnique({ where: { id } });
  if (!arriendo) {
    throw createError({ statusCode: 404, message: "Arriendo no encontrado" });
  }
  if (arriendo.fechaHoraEntrega) {
    throw createError({ statusCode: 409, message: "Este arriendo ya registra una entrega" });
  }

  await prisma.arriendo.update({
    where: { id },
    data: {
      fechaHoraEntrega: fecha,
      fotoEntrega,
    },
  });

  return { ok: true };
});
