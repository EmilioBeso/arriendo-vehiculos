export default defineEventHandler(async (event) => {
  // trae todos los clientes de la base de datos (clientes son arriendos agrupados por rut)
  await requireUserSession(event);

  // se agrupa por clienteRut para obtener una fila por cliente ya que los datos del cliente viven dentro de Arriendos
  const arriendos = await prisma.arriendo.findMany({
    orderBy: { fechaInicio: "desc" },
    select: {
      clienteRut: true,
      clienteNombreCompleto: true,
      clienteTelefono: true,
    },
  });

  const clientesPorRut = new Map<
    string,
    { rut: string; nombreCompleto: string; telefono: string; cantidadArriendos: number }
  >();

  for (const a of arriendos) {
    const existente = clientesPorRut.get(a.clienteRut);
    if (existente) {
      existente.cantidadArriendos += 1;
    } else {
      clientesPorRut.set(a.clienteRut, {
        rut: a.clienteRut,
        nombreCompleto: a.clienteNombreCompleto,
        telefono: a.clienteTelefono,
        cantidadArriendos: 1,
      });
    }
  }

  return Array.from(clientesPorRut.values()).sort((a, b) =>
    a.nombreCompleto.localeCompare(b.nombreCompleto)
  );
});
