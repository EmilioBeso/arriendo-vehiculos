import bcrypt from "bcryptjs";
// cambiar la contraseña del usuario logueado

export default defineEventHandler(async (event) => {
  const { user } = await requireUserSession(event);
  const { actual, nueva } = await readBody(event);

  if (!actual||!nueva) {
    throw createError({ statusCode: 400, message: "Debe ingresar su contraseña actual y la nueva contraseña" });
  }

  const usuario = await prisma.usuario.findUnique({ where: { rut: user.rut } });
  if (!usuario) {
    throw createError({ statusCode: 404, message: "Usuario no encontrado" });
  }

  const passwordValido = await bcrypt.compare(actual, usuario.password);
  if (!passwordValido) {
    throw createError({ statusCode: 401, message: "La contraseña actual no es correcta" });
  }

  const hash = await bcrypt.hash(nueva, 12);

  await prisma.usuario.update({
    where: { rut: user.rut },
    data: { password: hash },
  });

  return { ok: true };
});
