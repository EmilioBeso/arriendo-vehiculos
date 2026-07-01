export default defineEventHandler(async (event) => {
  await requireAdmin(event);

  return await prisma.usuario.findMany({
    orderBy: { nombreCompleto: "asc" },
    include: { perfil: true },
  });
});
