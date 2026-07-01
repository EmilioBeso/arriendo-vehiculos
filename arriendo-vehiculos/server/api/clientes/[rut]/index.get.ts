export default defineEventHandler(async (event) => {
  // trae a un cliente específico de la base de datos (clientes son arriendos agrupados por rut)
  await requireUserSession(event);

  const rut = getRouterParam(event, "rut");

  const arriendos = await prisma.arriendo.findMany({
    where: { clienteRut: rut },
    orderBy: { fechaInicio: "desc" },
    include: {
      vehiculo: { include: { tipo: true } },
      usuario: true,
    },
  });

  if (arriendos.length === 0) {
    throw createError({ statusCode: 404, message: "No se encontró un cliente con ese RUT" });
  }

  const { clienteRut, clienteNombreCompleto, clienteTelefono } = arriendos[0];

  return {
    rut: clienteRut,
    nombreCompleto: clienteNombreCompleto,
    telefono: clienteTelefono,
    arriendos,
  };
});
