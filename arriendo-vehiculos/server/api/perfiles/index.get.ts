export default defineEventHandler(async () => {
  // trae todos los perfiles de la base de datos(ejecutivo, administrador)
  return await prisma.perfil.findMany({
    orderBy: { id: "asc" },
  });
});
