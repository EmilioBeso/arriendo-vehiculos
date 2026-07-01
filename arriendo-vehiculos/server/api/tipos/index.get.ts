export default defineEventHandler(async (event) => {
  // disponible para cualquier usuario (se usa al crear vehículos/arriendos)
  // trae todos los tipos de vehículos de la base de datos con sus datos
  await requireUserSession(event);

  return await prisma.tipo.findMany({
    orderBy: { nombre: "asc" },
  });
});
