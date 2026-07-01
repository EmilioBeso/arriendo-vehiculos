<script setup lang="ts">
import { z } from 'zod'
import type { Usuario, Perfil } from '~/types/usuario'

definePageMeta({
    middleware: ['admin']
})

const { user } = useUserSession()

const { data: usuarios, refresh } = await useFetch<Usuario[]>('/api/usuarios')
const { data: perfiles } = await useFetch<Perfil[]>('/api/perfiles')

// agregar usuario
const schemaNuevoUsuario = z.object({
    rut: z.string().min(9, 'Ingresa un RUT válido').max(12),
    password: z.string().min(6, 'La contraseña debe tener al menos 6 caracteres').max(20, 'La contraseña debe tener como máximo 20 caracteres'),
    nombreCompleto: z.string().min(4, 'El nombre debe tener como mínimo 4 caracteres').max(100)
})

const mostrarFormAgregar = ref(false)
const errorFormAgregar = ref('')
const guardandoNuevoUsuario = ref(false)

function perfilIdPorDefecto() {
    return perfiles.value?.find(p => p.nombre === 'Ejecutivo')?.id ?? perfiles.value?.[0]?.id ?? 0
}

const formNuevoUsuario = reactive({
    nombreCompleto: '',
    password: '',
    perfilId: perfilIdPorDefecto(),
    activo: true,
    rut: ''
})

function resetFormAgregar() {
    formNuevoUsuario.nombreCompleto = ''
    formNuevoUsuario.password = ''
    formNuevoUsuario.perfilId = perfilIdPorDefecto()
    formNuevoUsuario.activo = true
    formNuevoUsuario.rut = ''
    errorFormAgregar.value = ''
}

function cerrarFormAgregar() {
    mostrarFormAgregar.value = false
    resetFormAgregar()
}

async function guardarUsuario() {
    guardandoNuevoUsuario.value = true
    errorFormAgregar.value = ''
    try {
        await $fetch('/api/usuarios', {
            method: 'POST',
            body: formNuevoUsuario
        })
        cerrarFormAgregar()
        await refresh()
    }
    catch (err: any) {
        errorFormAgregar.value = getApiErrorMessage(err, 'No se pudo crear el usuario.')
    }
    finally {
        guardandoNuevoUsuario.value = false
    }
}

// cambiar contraseña
const mostrarFormContrasena = ref(false)
const errorContrasena = ref('')
const guardandoContrasena = ref(false)
const usuarioContrasena = ref<Usuario | null>(null)
const formContrasena = reactive({
    nueva: ''
})

function resetFormContrasena() {
    formContrasena.nueva = ''
    errorContrasena.value = ''
}

function abrirModalContrasena(usuario: Usuario) {
    usuarioContrasena.value = usuario
    resetFormContrasena()
    mostrarFormContrasena.value = true
}

function cerrarModalContrasena() {
    mostrarFormContrasena.value = false
    usuarioContrasena.value = null
    resetFormContrasena()
}

async function cambiarContrasena() {
    guardandoContrasena.value = true
    errorContrasena.value = ''
    try {
        await $fetch(`/api/usuarios/${usuarioContrasena.value?.rut}/password`, {
            method: 'PATCH',
            body: { password: formContrasena.nueva }
        })
        cerrarModalContrasena()
    }
    catch (err: any) {
        errorContrasena.value = getApiErrorMessage(err, 'No se pudo cambiar la contraseña.')
    }
    finally {
        guardandoContrasena.value = false
    }
}

// cambiar perfil
const mostrarFormCambiarPerfil = ref(false)
const guardandoCambioPerfil = ref(false)
const usuarioCambiarPerfil = ref<Usuario | null>(null)

const formCambiarPerfil = reactive({
    perfilId: 0
})

function abrirModalCambiarPerfil(usuario: Usuario) {
    usuarioCambiarPerfil.value = usuario
    formCambiarPerfil.perfilId = usuario.perfilId
    mostrarFormCambiarPerfil.value = true
}

function cerrarModalCambiarPerfil() {
    mostrarFormCambiarPerfil.value = false
    usuarioCambiarPerfil.value = null
}

async function cambiarPerfil() {
    guardandoCambioPerfil.value = true
    try {
        await $fetch(`/api/usuarios/${usuarioCambiarPerfil.value?.rut}/perfil`, {
            method: 'PATCH',
            body: { perfilId: formCambiarPerfil.perfilId }
        })
        cerrarModalCambiarPerfil()
        await refresh()
    }
    catch (err: any) {
        useToast().add({
            color: 'error',
            icon: 'i-heroicons-exclamation-circle',
            title: 'No se pudo cambiar el perfil',
            description: getApiErrorMessage(err, 'Ocurrió un error al cambiar el perfil.')
        })
    }
    finally {
        guardandoCambioPerfil.value = false
    }
}

// activar o desactivar usuario
async function activarUsuario(usuario: Usuario) {
    try {
        await $fetch(`/api/usuarios/${usuario.rut}/activar`, { method: 'PATCH' })
        await refresh()
        useToast().add({
            duration: 2000,
            icon: 'i-lucide-lock',
            title: 'Estado de Usuario',
            description: `Se actualizó el estado de ${usuario.nombreCompleto}`
        })
    } catch (err: any) {
        useToast().add({
            color: 'error',
            icon: 'i-heroicons-exclamation-circle',
            title: 'No se pudo actualizar el estado',
            description: getApiErrorMessage(err, 'Ocurrió un error al actualizar el estado del usuario.')
        })
    }
}

// borrar usuario
const mostrarConfirmBorrar = ref(false)
const borrandoUsuario = ref(false)
const errorBorrar = ref('')
const usuarioBorrar = ref<Usuario | null>(null)

function cerrarConfirmBorrar() {
    mostrarConfirmBorrar.value = false
    usuarioBorrar.value = null
    errorBorrar.value = ''
}

function confirmarBorrarUsuario(usuario: Usuario) {
    usuarioBorrar.value = usuario
    mostrarConfirmBorrar.value = true
}

async function borrarUsuario() {
    borrandoUsuario.value = true
    errorBorrar.value = ''
    try {
        await $fetch(`/api/usuarios/${usuarioBorrar.value?.rut}`, { method: 'DELETE' })
        cerrarConfirmBorrar()
        await refresh()
    }
    catch (err: any) {
        errorBorrar.value = getApiErrorMessage(err, 'No se pudo eliminar el usuario.')
    }
    finally {
        borrandoUsuario.value = false
    }
}
</script>

<template>
    <div class="space-y-8">
        <section class="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
                <h1 class="text-3xl font-extrabold tracking-tight text-brand-blue sm:text-4xl">
                    Usuarios del sistema
                </h1>
                <p class="mt-3 max-w-2xl text-base leading-7 text-brand-gray/80">
                    Visualice y administre los usuarios del sistema.
                </p>
            </div>

            <UButton @click="mostrarFormAgregar = true" variant="outline" color="neutral" icon="i-heroicons-plus"
                :ui="formBtnOutlineCTOUi">
                Agregar Usuario
            </UButton>
        </section>

        <section class="grid gap-4 md:grid-cols-2">
            <UsuarioCard v-for="usuario in usuarios" :key="usuario.rut" :usuario="usuario"
                :mi-propio-rut="user?.rut ?? ''" @cambiar-contrasena="abrirModalContrasena"
                @cambiar-perfil="abrirModalCambiarPerfil" @activar-usuario="activarUsuario"
                @borrar-usuario="confirmarBorrarUsuario" />
        </section>
    </div>

    <!-- Modal para nuevo usuario -->
    <BaseFormModal v-model:open="mostrarFormAgregar" title="Agregar Usuario"
        description="Completa los datos para registrar un nuevo usuario.">
        <UForm class="space-y-4" :state="formNuevoUsuario" :schema="schemaNuevoUsuario" @submit="guardarUsuario">
            <UFormField label="Nombre y Apellido" name="nombreCompleto">
                <UInput v-model="formNuevoUsuario.nombreCompleto" color="neutral" variant="outline" class="w-full"
                    placeholder="Ej: Pepito Perejil" />
            </UFormField>

            <UFormField label="RUT" name="rut">
                <UInput v-model="formNuevoUsuario.rut" color="neutral" variant="outline" class="w-full"
                    placeholder="Ej: 12345678-9" />
            </UFormField>

            <UFormField label="Contraseña" name="password">
                <UInput type="password" v-model="formNuevoUsuario.password" color="neutral" variant="outline"
                    class="w-full" placeholder="Al menos 6 caracteres" />
            </UFormField>

            <UFormField label="Estado" name="activo">
                <USwitch v-model="formNuevoUsuario.activo" unchecked-icon="i-lucide-x" checked-icon="i-lucide-check"
                    label="Usuario Activo" :ui=formSwitchUi />
            </UFormField>

            <UFormField label="Perfil" name="perfilId">
                <URadioGroup v-model="formNuevoUsuario.perfilId"
                    :items="perfiles?.map(p => ({ label: p.nombre, value: p.id })) ?? []" :ui="formRadioGroupUi" />
            </UFormField>

            <UAlert v-if="errorFormAgregar" color="error" variant="soft" icon="i-heroicons-exclamation-circle"
                :title="errorFormAgregar" />

            <div class="flex justify-end gap-3 pt-2">
                <UButton type="button" color="neutral" variant="subtle" @click="cerrarFormAgregar">
                    Cancelar
                </UButton>

                <UButton type="submit" color="neutral" icon="i-heroicons-check" :loading="guardandoNuevoUsuario"
                    :ui="formBtnCTOUi">
                    Agregar Usuario
                </UButton>
            </div>
        </UForm>
    </BaseFormModal>

    <!-- Modal para cambiar contraseña -->
    <BaseFormModal v-model:open="mostrarFormContrasena" title="Cambiar Contraseña" :description="usuarioContrasena
        ? `Actualiza la contraseña de ${usuarioContrasena.nombreCompleto}.`
        : 'Actualiza la contraseña del usuario seleccionado.'">
        <form class="space-y-4" @submit.prevent="cambiarContrasena">
            <UFormField label="Nueva contraseña" name="nueva-contrasena">
                <UInput v-model="formContrasena.nueva" type="password" color="neutral" variant="outline"
                    class="w-full" placeholder="Ingresa la nueva contraseña" />
            </UFormField>

            <UAlert v-if="errorContrasena" color="error" variant="soft" icon="i-heroicons-exclamation-circle"
                :title="errorContrasena" />

            <div class="flex justify-end gap-3 pt-2">
                <UButton type="button" color="neutral" variant="subtle" @click="cerrarModalContrasena">
                    Cancelar
                </UButton>

                <UButton type="submit" color="neutral" icon="i-heroicons-key" :loading="guardandoContrasena"
                    :ui="formBtnCTOUi">
                    Guardar contraseña
                </UButton>
            </div>
        </form>
    </BaseFormModal>

    <!-- Modal para cambiar perfil -->
    <BaseFormModal v-model:open="mostrarFormCambiarPerfil" title="Cambiar Perfil" :description="usuarioCambiarPerfil
        ? `Cambia el perfil de ${usuarioCambiarPerfil.nombreCompleto}.`
        : 'Cambia el perfil del usuario seleccionado.'">
        <form @submit.prevent="cambiarPerfil">
            <UFormField label="Perfil" name="perfilId">
                <URadioGroup v-model="formCambiarPerfil.perfilId"
                    :items="perfiles?.map(p => ({ label: p.nombre, value: p.id })) ?? []" :ui="formRadioGroupUi" />
            </UFormField>

            <div class="flex justify-end gap-3 pt-4">
                <UButton type="button" color="neutral" variant="subtle" @click="cerrarModalCambiarPerfil">
                    Cancelar
                </UButton>

                <UButton type="submit" color="neutral" icon="i-lucide-shield-half" :loading="guardandoCambioPerfil"
                    :ui="formBtnCTOUi">
                    Cambiar Perfil
                </UButton>
            </div>
        </form>
    </BaseFormModal>

    <!-- Modal de confirmación para borrar usuario -->
    <BaseFormModal v-model:open="mostrarConfirmBorrar" title="Borrar Usuario" :description="usuarioBorrar
        ? `¿Estás seguro que deseas borrar a ${usuarioBorrar.nombreCompleto}? Esta acción no se puede deshacer.`
        : ''">
        <div class="space-y-4">
            <UAlert v-if="errorBorrar" color="error" variant="soft" icon="i-heroicons-exclamation-circle"
                :title="errorBorrar" />
            <div class="flex justify-end gap-3 pt-2">
                <UButton type="button" color="neutral" variant="subtle" @click="cerrarConfirmBorrar">
                    Cancelar
                </UButton>
                <UButton type="button" icon="i-lucide-trash-2" :loading="borrandoUsuario" :ui="formBtnError"
                    @click="borrarUsuario">
                    Borrar Usuario
                </UButton>
            </div>
        </div>
    </BaseFormModal>
</template>
