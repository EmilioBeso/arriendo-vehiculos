export default defineEventHandler(async (event) => {
  await requireAdmin(event);
  // trae todos los usuarios de la base de datos con sus perfiles (solo para administradores)

  return await prisma.usuario.findMany({
    orderBy: { nombreCompleto: "asc" },
    include: { perfil: true },
  });
});
