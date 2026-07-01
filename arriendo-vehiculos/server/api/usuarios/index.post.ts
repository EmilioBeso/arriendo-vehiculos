import bcrypt from "bcryptjs";
// crear un usuario en la base de datos y lo hashea(solo para administradores)

export default defineEventHandler(async (event) => {
  await requireAdmin(event);

  const { rut, password, nombreCompleto, activo, perfilId } = await readBody(event);
// validar que todos los campos del usuario estén presentes
  if (!rut||!password||!nombreCompleto||perfilId === undefined) {
    throw createError({ statusCode: 400, message: "Todos los campos son obligatorios" });
  }

  // validar que el rut no esté en uso
  const existente = await prisma.usuario.findUnique({ where: { rut: rut.trim() } });
  if (existente) {
    throw createError({ statusCode: 409, message: "Ya existe un usuario registrado con ese RUT" });
  }

  const hash = await bcrypt.hash(password, 12);

  await prisma.usuario.create({
    data: {
      rut: rut.trim(),
      password: hash,
      nombreCompleto: nombreCompleto.trim(),
      activo: activo ?? true,
      perfilId: Number(perfilId),
    },
  });

  return { ok: true };
});
