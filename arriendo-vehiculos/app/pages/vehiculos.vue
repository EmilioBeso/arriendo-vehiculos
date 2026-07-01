<script setup lang="ts">
import { z } from 'zod'
import type { Vehiculo, EstadoVehiculo } from '~/types/vehiculo'
import type { Tipo } from '~/types/tipo'

const { user } = useUserSession()
// el administrador puede agregar, editar y borrar vehículos, el ejecutivo solo puede cambiar el estado
const esAdmin = computed(() => user.value?.perfil === 'Administrador')

const { data: vehiculos, refresh } = await useFetch<Vehiculo[]>('/api/vehiculos')
const { data: tipos } = await useFetch<Tipo[]>('/api/tipos')

const ESTADOS: { value: EstadoVehiculo; label: string }[] = [
    { value: 'disponible', label: 'Disponible' },
    { value: 'arrendado', label: 'Arrendado' },
    { value: 'en mantenimiento', label: 'En mantenimiento' },
    { value: 'de baja', label: 'De baja' },
]

function colorEstado(estado: EstadoVehiculo) {
    return {
        disponible: 'bg-brand-green/10 text-brand-green',
        arrendado: 'bg-brand-cyan/10 text-brand-cyan',
        'en mantenimiento': 'bg-brand-yellow/15 text-brand-yellow',
        'de baja': 'bg-brand-red/10 text-brand-red',
    }[estado]
}

// solo el administrador puede agregar, editar y borrar vehículos
const schemaVehiculo = z.object({
    patente: z.string().min(4, 'Ingresa una patente válida').max(10),
    marca: z.string().min(1, 'Ingresa la marca'),
    modelo: z.string().min(1, 'Ingresa el modelo'),
    tipoId: z.number({ message: 'Selecciona un tipo de vehículo' }),
    foto: z.string({ message: 'Sube una fotografía del vehículo' }).min(1, 'Sube una fotografía del vehículo')
})

const mostrarForm = ref(false)
const errorForm = ref('')
const guardando = ref(false)
const vehiculoEditando = ref<Vehiculo | null>(null)

const form = reactive({
    patente: '',
    marca: '',
    modelo: '',
    tipoId: undefined as number | undefined,
    foto: null as string | null
})

function abrirNuevo() {
    vehiculoEditando.value = null
    form.patente = ''
    form.marca = ''
    form.modelo = ''
    form.tipoId = undefined
    form.foto = null
    errorForm.value = ''
    mostrarForm.value = true
}

function abrirEditar(vehiculo: Vehiculo) {
    vehiculoEditando.value = vehiculo
    form.patente = vehiculo.patente
    form.marca = vehiculo.marca
    form.modelo = vehiculo.modelo
    form.tipoId = vehiculo.tipoId
    form.foto = vehiculo.foto
    errorForm.value = ''
    mostrarForm.value = true
}

function cerrarForm() {
    mostrarForm.value = false
    vehiculoEditando.value = null
}

async function guardar() {
    guardando.value = true
    errorForm.value = ''
    try {
        if (vehiculoEditando.value) {
            await $fetch(`/api/vehiculos/${vehiculoEditando.value.id}`, { method: 'PATCH', body: form })
        } else {
            await $fetch('/api/vehiculos', { method: 'POST', body: form })
        }
        cerrarForm()
        await refresh()
    } catch (err: any) {
        errorForm.value = getApiErrorMessage(err, 'No se pudo guardar el vehículo.')
    } finally {
        guardando.value = false
    }
}

// borrar vehículo
const mostrarConfirmBorrar = ref(false)
const borrando = ref(false)
const errorBorrar = ref('')
const vehiculoBorrar = ref<Vehiculo | null>(null)

function confirmarBorrar(vehiculo: Vehiculo) {
    vehiculoBorrar.value = vehiculo
    errorBorrar.value = ''
    mostrarConfirmBorrar.value = true
}

function cerrarConfirmBorrar() {
    mostrarConfirmBorrar.value = false
    vehiculoBorrar.value = null
}

async function borrar() {
    borrando.value = true
    errorBorrar.value = ''
    try {
        await $fetch(`/api/vehiculos/${vehiculoBorrar.value?.id}`, { method: 'DELETE' })
        cerrarConfirmBorrar()
        await refresh()
    } catch (err: any) {
        errorBorrar.value = getApiErrorMessage(err, 'No se pudo eliminar el vehículo.')
    } finally {
        borrando.value = false
    }
}

// cambiar estado (admin y ejecutivo)
const mostrarFormEstado = ref(false)
const guardandoEstado = ref(false)
const vehiculoEstado = ref<Vehiculo | null>(null)
const formEstado = reactive({ estado: 'disponible' as EstadoVehiculo })

function abrirCambiarEstado(vehiculo: Vehiculo) {
    vehiculoEstado.value = vehiculo
    formEstado.estado = vehiculo.estado
    mostrarFormEstado.value = true
}

function cerrarCambiarEstado() {
    mostrarFormEstado.value = false
    vehiculoEstado.value = null
}

async function guardarEstado() {
    guardandoEstado.value = true
    try {
        await $fetch(`/api/vehiculos/${vehiculoEstado.value?.id}/estado`, {
            method: 'PATCH',
            body: { estado: formEstado.estado }
        })
        cerrarCambiarEstado()
        await refresh()
    } catch (err: any) {
        useToast().add({
            color: 'error',
            icon: 'i-heroicons-exclamation-circle',
            title: 'No se pudo cambiar el estado',
            description: getApiErrorMessage(err, 'Ocurrió un error al cambiar el estado del vehículo.')
        })
    }
    finally {
        guardandoEstado.value = false
    }
}
</script>

<template>
    <div class="space-y-8">
        <section class="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
                <h1 class="text-3xl font-extrabold tracking-tight text-brand-blue sm:text-4xl">
                    Vehículos
                </h1>
                <p class="mt-3 max-w-2xl text-base leading-7 text-brand-gray/80">
                    Inventario de vehículos disponibles para arriendo.
                </p>
            </div>

            <UButton v-if="esAdmin" @click="abrirNuevo" variant="outline" color="neutral" icon="i-heroicons-plus"
                :ui="formBtnOutlineCTOUi">
                Agregar Vehículo
            </UButton>
        </section>

        <section class="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <UCard v-for="vehiculo in vehiculos" :key="vehiculo.id" class="border border-brand-border bg-white/95">
                <img :src="vehiculo.foto" :alt="`${vehiculo.marca} ${vehiculo.modelo}`"
                    class="mb-3 h-36 w-full rounded-lg object-cover" />

                <div class="flex items-start justify-between gap-2">
                    <div>
                        <p class="text-lg font-bold text-brand-blue">{{ vehiculo.marca }} {{ vehiculo.modelo }}</p>
                        <p class="text-sm text-brand-gray/70">Patente: {{ vehiculo.patente }}</p>
                        <p class="text-sm text-brand-gray/70">{{ vehiculo.tipo?.nombre }}</p>
                    </div>
                    <span class="inline-flex shrink-0 rounded-full px-3 py-1 text-xs font-semibold"
                        :class="colorEstado(vehiculo.estado)">
                        {{ vehiculo.estado }}
                    </span>
                </div>

                <div class="mt-4 flex flex-wrap justify-end gap-2">
                    <UButton icon="i-lucide-refresh-ccw" size="xs" variant="soft" color="neutral"
                        @click="abrirCambiarEstado(vehiculo)">
                        Cambiar estado
                    </UButton>
                    <template v-if="esAdmin">
                        <UButton icon="i-lucide-pencil" size="xs" variant="soft" color="neutral"
                            @click="abrirEditar(vehiculo)">
                            Editar
                        </UButton>
                        <UButton icon="i-lucide-trash-2" size="xs" variant="soft" :ui="formBtnError"
                            @click="confirmarBorrar(vehiculo)">
                            Borrar
                        </UButton>
                    </template>
                </div>
            </UCard>
        </section>
    </div>

    <!-- Modal nuevo/editar vehículo -->
    <BaseFormModal v-model:open="mostrarForm" :title="vehiculoEditando ? 'Editar Vehículo' : 'Agregar Vehículo'"
        description="Completa los datos del vehículo.">
        <UForm class="space-y-4" :state="form" :schema="schemaVehiculo" @submit="guardar">
            <UFormField label="Patente" name="patente">
                <UInput v-model="form.patente" class="w-full" placeholder="Ej: ABCD12" />
            </UFormField>

            <UFormField label="Marca" name="marca">
                <UInput v-model="form.marca" class="w-full" placeholder="Ej: Toyota" />
            </UFormField>

            <UFormField label="Modelo" name="modelo">
                <UInput v-model="form.modelo" class="w-full" placeholder="Ej: Yaris" />
            </UFormField>

            <UFormField label="Tipo de vehículo" name="tipoId">
                <USelect v-model="form.tipoId" :items="tipos?.map(t => ({ label: t.nombre, value: t.id })) ?? []"
                    class="w-full" placeholder="Selecciona un tipo" />
            </UFormField>

            <UFormField label="Fotografía" name="foto">
                <FotoUpload v-model="form.foto" />
            </UFormField>

            <UAlert v-if="errorForm" color="error" variant="soft" icon="i-heroicons-exclamation-circle"
                :title="errorForm" />

            <div class="flex justify-end gap-3 pt-2">
                <UButton type="button" color="neutral" variant="subtle" @click="cerrarForm">Cancelar</UButton>
                <UButton type="submit" color="neutral" :loading="guardando" :ui="formBtnCTOUi">Guardar</UButton>
            </div>
        </UForm>
    </BaseFormModal>

    <!-- Modal confirmar borrar -->
    <BaseFormModal v-model:open="mostrarConfirmBorrar" title="Borrar Vehículo" :description="vehiculoBorrar
        ? `¿Estás seguro que deseas borrar el vehículo con patente '${vehiculoBorrar.patente}'? Esta acción no se puede deshacer.`
        : ''">
        <div class="space-y-4">
            <UAlert v-if="errorBorrar" color="error" variant="soft" icon="i-heroicons-exclamation-circle"
                :title="errorBorrar" />
            <div class="flex justify-end gap-3 pt-2">
                <UButton type="button" color="neutral" variant="subtle" @click="cerrarConfirmBorrar">Cancelar</UButton>
                <UButton type="button" icon="i-lucide-trash-2" :loading="borrando" :ui="formBtnError"
                    @click="borrar">Borrar Vehículo</UButton>
            </div>
        </div>
    </BaseFormModal>

    <!-- Modal cambiar estado -->
    <BaseFormModal v-model:open="mostrarFormEstado" title="Cambiar estado del vehículo" :description="vehiculoEstado
        ? `Vehículo ${vehiculoEstado.marca} ${vehiculoEstado.modelo} - ${vehiculoEstado.patente}`
        : ''">
        <form @submit.prevent="guardarEstado">
            <UFormField label="Estado" name="estado">
                <URadioGroup v-model="formEstado.estado" :items="ESTADOS" />
            </UFormField>

            <div class="flex justify-end gap-3 pt-4">
                <UButton type="button" color="neutral" variant="subtle" @click="cerrarCambiarEstado">Cancelar</UButton>
                <UButton type="submit" color="neutral" :loading="guardandoEstado" :ui="formBtnCTOUi">Guardar</UButton>
            </div>
        </form>
    </BaseFormModal>
</template>
