export default defineEventHandler(async (event) => {
  // trae todos los vehículos de la base de datos
  await requireUserSession(event);

  return await prisma.vehiculo.findMany({
    orderBy: { patente: "asc" },
    include: { tipo: true },
  });
});
