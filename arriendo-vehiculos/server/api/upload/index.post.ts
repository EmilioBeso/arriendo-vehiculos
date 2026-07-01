import { randomUUID } from "node:crypto";
import { writeFile } from "node:fs/promises";
import { join } from "node:path";
// recibe una imagen y se guarda en el disco del servidor, devolviendo la ruta de acceso a la imagen
// que solo se permitan ciertos tipos de archivos
const EXTENSIONES_PERMITIDAS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/jpg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export default defineEventHandler(async (event) => {
  await requireUserSession(event);

  const partes = await readMultipartFormData(event);
  const archivo = partes?.find((p) => p.name === "file");

  if (!archivo || !archivo.data || !archivo.type) {
    throw createError({ statusCode: 400, message: "Debe adjuntar una fotografía" });
  }

  const extension = EXTENSIONES_PERMITIDAS[archivo.type];
  if (!extension) {
    throw createError({ statusCode: 400, message: "Solo se permiten imágenes JPG, PNG o WEBP" });
  }

  const nombreArchivo = `${randomUUID()}.${extension}`;
  const rutaDisco = join(process.cwd(), "public", "uploads", nombreArchivo);

  await writeFile(rutaDisco, archivo.data);

  return { ruta: `/uploads/${nombreArchivo}` };
});
