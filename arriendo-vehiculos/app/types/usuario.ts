export interface Perfil {
  id: number
  nombre: string
}

export interface Usuario {
  rut: string
  nombreCompleto: string
  activo: boolean
  perfilId: number
  perfil?: Perfil
}
