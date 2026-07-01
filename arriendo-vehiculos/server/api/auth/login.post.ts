import bcrypt from "bcryptjs";
// verificar credenciales de usuario y crear sesión

export default defineEventHandler(async (event) => {
  // obtener rut y password que ingresó el usuario
  const { rut, password } = await readBody(event);

  // revisar que usuario haya escrito rut y password
  if (!rut || !password) {
    throw createError({ statusCode: 401, message: "Credenciales no son válidas" });
  }

  // revisar si hay una cuenta con el rut indicado
  const usuario = await prisma.usuario.findUnique({
    where: { rut },
    include: { perfil: true },
  });
  if (!usuario) {
    throw createError({ statusCode: 401, message: "Credenciales no son válidas" });
  }

  // revisar si password es correcto
  const passwordValido = await bcrypt.compare(password, usuario.password);
  if (!passwordValido) {
    throw createError({ statusCode: 401, message: "Credenciales no son válidas" });
  }

  // revisar si la cuenta está activa
  if (!usuario.activo) {
    throw createError({ statusCode: 401, message: "Acceso al sistema suspendido" });
  }

  // Guardar sesión con nuxt-auth-utils
  await setUserSession(event, {
    user: {
      rut: usuario.rut,
      nombreCompleto: usuario.nombreCompleto,
      activo: usuario.activo,
      perfil: usuario.perfil.nombre,
    },
  });

  return { ok: true };
});
