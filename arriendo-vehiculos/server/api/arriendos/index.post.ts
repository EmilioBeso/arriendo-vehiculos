export default defineEventHandler(async (event) => {
  // crea un nuevo arriendo en la base de datos
  const { user } = await requireUserSession(event); // ejecutivo o administrador

  const {
    clienteRut,
    clienteNombreCompleto,
    clienteTelefono,
    vehiculoId,
    fechaInicio,
    fechaTermino,
  } = await readBody(event);

  if (
    !clienteRut ||
    !clienteNombreCompleto ||
    !clienteTelefono ||
    !vehiculoId ||
    !fechaInicio ||
    !fechaTermino
  ) {
    throw createError({ statusCode: 400, message: "Todos los campos son obligatorios" });
  }

  const inicio = new Date(fechaInicio);
  const termino = new Date(fechaTermino);

  if (isNaN(inicio.getTime()) || isNaN(termino.getTime())) {
    throw createError({ statusCode: 400, message: "Las fechas ingresadas no son válidas" });
  }

  // la fecha de inicio no puede ser anterior al día de hoy
  // se compara como texto año, mes, dia para evitar problemas de zona horaria al convertir fechas sin hora a objetos Date
  const hoyTexto = new Date().toLocaleDateString("en-CA"); // formato YYYY-MM-DD
  const inicioTexto = String(fechaInicio).slice(0, 10);
  const terminoTexto = String(fechaTermino).slice(0, 10);

  if (inicioTexto < hoyTexto) {
    throw createError({ statusCode: 400, message: "La fecha de inicio no puede ser anterior al día de hoy" });
  }

  // la fecha de término no puede ser anterior a la de inicio
  if (terminoTexto < inicioTexto) {
    throw createError({ statusCode: 400, message: "La fecha de término no puede ser anterior a la fecha de inicio" });
  }

  // el vehículo debe existir y estar disponible
  const vehiculo = await prisma.vehiculo.findUnique({
    where: { id: Number(vehiculoId) },
    include: { tipo: true },
  });
  if (!vehiculo) {
    throw createError({ statusCode: 404, message: "El vehículo indicado no existe" });
  }
  if (vehiculo.estado !== "disponible") {
    throw createError({ statusCode: 409, message: "Solo se pueden arrendar vehículos disponibles" });
  }

  // calcular el valor del arriendo: tarifa diaria del tipo * cantidad de días (con mínimo 1 día)
  const msPorDia = 1000 * 60 * 60 * 24;
  const dias = Math.max(1, Math.ceil((termino.getTime() - inicio.getTime()) / msPorDia));
  const valorArriendo = vehiculo.tipo.valorArriendoDiario * dias;

  await prisma.$transaction([
    prisma.arriendo.create({
      data: {
        clienteRut: clienteRut.trim(),
        clienteNombreCompleto: clienteNombreCompleto.trim(),
        clienteTelefono: clienteTelefono.trim(),
        vehiculoId: vehiculo.id,
        usuarioRut: user.rut,
        fechaInicio: inicio,
        fechaTermino: termino,
        valorArriendo,
      },
    }),
    prisma.vehiculo.update({
      where: { id: vehiculo.id },
      data: { estado: "arrendado" },
    }),
  ]);

  return { ok: true };
});
