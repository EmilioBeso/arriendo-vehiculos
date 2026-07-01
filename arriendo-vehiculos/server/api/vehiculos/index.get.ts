export default defineEventHandler(async (event) => {
  await requireUserSession(event);

  return await prisma.vehiculo.findMany({
    orderBy: { patente: "asc" },
    include: { tipo: true },
  });
});
