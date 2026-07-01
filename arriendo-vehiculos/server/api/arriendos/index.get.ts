export default defineEventHandler(async (event) => {
  await requireUserSession(event);

  return await prisma.arriendo.findMany({
    orderBy: { fechaInicio: "desc" },
    include: {
      vehiculo: { include: { tipo: true } },
      usuario: true,
    },
  });
});
