export default defineEventHandler(async (event) => {
  // actualiza datos de un cliente especifico y todos sus arriendos en la base de datos (clientes son arriendos agrupados por rut)
  await requireUserSession(event);

  const rut = getRouterParam(event, "rut");
  const { nombreCompleto, telefono } = await readBody(event);

  if (!nombreCompleto || !telefono) {
    throw createError({ statusCode: 400, message: "Todos los campos son obligatorios" });
  }

  const resultado = await prisma.arriendo.updateMany({
    where: { clienteRut: rut },
    data: {
      clienteNombreCompleto: nombreCompleto.trim(),
      clienteTelefono: telefono.trim(),
    },
  });

  if (resultado.count === 0) {
    throw createError({ statusCode: 404, message: "No se encontró un cliente con ese RUT" });
  }

  return { ok: true };
});
