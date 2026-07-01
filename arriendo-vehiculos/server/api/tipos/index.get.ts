export default defineEventHandler(async (event) => {
  // disponible para cualquier usuario (se usa al crear vehículos/arriendos)
  await requireUserSession(event);

  return await prisma.tipo.findMany({
    orderBy: { nombre: "asc" },
  });
});
