export default defineEventHandler(async (event) => {
  // edita un tipo de vehiculo asegurando que no exista otro tipo con el mismo nombre (solo para administradores)
  await requireAdmin(event);

  const id = Number(getRouterParam(event, "id"));
  const { nombre, valorArriendoDiario } = await readBody(event);

  if (!nombre || valorArriendoDiario === undefined) {
    throw createError({ statusCode: 400, message: "Todos los campos son obligatorios" });
  }

  const duplicado = await prisma.tipo.findFirst({
    where: { nombre: nombre.trim(), NOT: { id } },
  });
  if (duplicado) {
    throw createError({ statusCode: 409, message: "Ya existe un tipo de vehículo con ese nombre" });
  }

  await prisma.tipo.update({
    where: { id },
    data: {
      nombre: nombre.trim(),
      valorArriendoDiario: Number(valorArriendoDiario),
    },
  });

  return { ok: true };
});
