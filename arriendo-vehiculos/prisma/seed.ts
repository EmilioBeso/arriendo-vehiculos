import bcrypt from "bcryptjs";
import { PrismaClient } from "../generated/prisma/client";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import "dotenv/config";

async function main() {
  const url = new URL(process.env.DATABASE_URL!);
  const adapter = new PrismaMariaDb({
    host: url.hostname,
    port: Number(url.port) || 3306,
    user: decodeURIComponent(url.username),
    password: decodeURIComponent(url.password),
    database: url.pathname.slice(1),
  });
  const prisma = new PrismaClient({ adapter });

  // Perfiles
  const admin = await prisma.perfil.upsert({
    where: { nombre: "Administrador" },
    update: {},
    create: { nombre: "Administrador" },
  });
  const ejecutivo = await prisma.perfil.upsert({
    where: { nombre: "Ejecutivo" },
    update: {},
    create: { nombre: "Ejecutivo" },
  });

  // Usuario administrador inicial (cambiar la contraseña tras el primer ingreso)
  const passwordHash = await bcrypt.hash("admin123", 12);
  await prisma.usuario.upsert({
    where: { rut: "11111111-1" },
    update: {},
    create: {
      rut: "11111111-1",
      password: passwordHash,
      nombreCompleto: "Administrador del Sistema",
      activo: true,
      perfilId: admin.id,
    },
  });

  // Tipos de vehículo de ejemplo
  const tipos = [
    { nombre: "Sedán", valorArriendoDiario: 25000 },
    { nombre: "SUV", valorArriendoDiario: 35000 },
    { nombre: "Camioneta", valorArriendoDiario: 40000 },
    { nombre: "Moto", valorArriendoDiario: 12000 },
    { nombre: "Coupé", valorArriendoDiario: 30000 },
  ];

  for (const tipo of tipos) {
    await prisma.tipo.upsert({
      where: { nombre: tipo.nombre },
      update: {},
      create: tipo,
    });
  }

  console.log("Seed completado.");
  console.log(`Usuario administrador -> RUT: 11111111-1 / Contraseña: admin123`);

  await prisma.$disconnect();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
