export default defineEventHandler(async (event) => {
  // crear un tipo de vehículo en la base de datos (solo para administradores)
  await requireAdmin(event);

  const { nombre, valorArriendoDiario } = await readBody(event);

  if (!nombre||valorArriendoDiario === undefined) {
    throw createError({ statusCode: 400, message: "Todos los campos son obligatorios" });
  }

  const existente = await prisma.tipo.findUnique({ where: { nombre: nombre.trim() } });
  if (existente) {
    throw createError({ statusCode: 409, message: "Ya existe un tipo de vehículo con ese nombre" });
  }

  await prisma.tipo.create({
    data: {
      nombre: nombre.trim(),
      valorArriendoDiario: Number(valorArriendoDiario),
    },
  });

  return { ok: true };
});
