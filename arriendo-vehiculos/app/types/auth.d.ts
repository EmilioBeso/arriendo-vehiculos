declare module "#auth-utils" {
  interface User {
    rut: string
    nombreCompleto: string
    activo: boolean
    perfil: string // puede ser administrador o usuario
  }
}
