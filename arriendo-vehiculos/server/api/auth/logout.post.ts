export default defineEventHandler(async (event) => {
  await clearUserSession(event);
  return { ok: true };
});

// desloguear al usuario y eliminar la sesión
