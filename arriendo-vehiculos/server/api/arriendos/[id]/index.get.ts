export default defineEventHandler(async (event) => {
  await requireUserSession(event);

  const id = Number(getRouterParam(event, "id"));

  const arriendo = await prisma.arriendo.findUnique({
    where: { id },
    include: {
      vehiculo: { include: { tipo: true } },
      usuario: true,
    },
  });

  if (!arriendo) {
    throw createError({ statusCode: 404, message: "Arriendo no encontrado" });
  }

  return arriendo;
});
