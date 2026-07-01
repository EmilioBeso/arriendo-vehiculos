import bcrypt from "bcryptjs";
// cambiar la contraseña de un usuario en la base de datos (solo para administradores)

export default defineEventHandler(async (event) => {
  await requireAdmin(event);

  const rut = getRouterParam(event, "rut");
  const { password } = await readBody(event);

  if (!password) {
    throw createError({ statusCode: 400, message: "Debe ingresar una contraseña" });
  }

  const hash = await bcrypt.hash(password, 12);

  await prisma.usuario.update({
    data: { password: hash },
    where: { rut },
  });

  return { ok: true };
});
