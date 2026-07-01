export default defineEventHandler(async (event) => {
  // trae todos los arriendos de la base de datos
  await requireUserSession(event);

  return await prisma.arriendo.findMany({
    orderBy: { fechaInicio: "desc" },
    include: {
      vehiculo: { include: { tipo: true } },
      usuario: true,
    },
  });
});
