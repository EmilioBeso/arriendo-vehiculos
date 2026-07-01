<script setup lang="ts">
import { z } from 'zod'
import type { Arriendo } from '~/types/arriendo'
import type { Vehiculo } from '~/types/vehiculo'
// se trae la información de todos los arriendos y vehículos
const { data: arriendos, refresh } = await useFetch<Arriendo[]>('/api/arriendos')
const { data: vehiculos, refresh: refreshVehiculos } = await useFetch<Vehiculo[]>('/api/vehiculos')
// filtrar solo los vehículos disponibles
const vehiculosDisponibles = computed(() => vehiculos.value?.filter(v => v.estado === 'disponible') ?? [])

function estadoArriendo(arriendo: Arriendo) {
    return arriendo.fechaHoraRecepcion ? 'Finalizado':'Vigente'
}

function colorEstadoArriendo(arriendo: Arriendo) {
    return arriendo.fechaHoraRecepcion ? 'bg-brand-gray/10 text-brand-gray':'bg-brand-green/10 text-brand-green'
}

function formatearFecha(fecha: string | null) {
    if (!fecha) return '—'
    return new Date(fecha).toLocaleDateString('es-CL')
}

// fecha en formato año, mes, dia de hoy, para usar en validaciones de fecha
function fechaHoyISO() {
    return new Date().toLocaleDateString('en-CA') // formato año mes dia en hora local
}

const schemaArriendo = z.object({
    clienteRut: z.string().min(3, 'Ingresa el RUT del cliente'),
    clienteNombreCompleto: z.string().min(2, 'Ingresa el nombre del cliente'),
    clienteTelefono: z.string().min(5, 'Ingresa el teléfono del cliente'),
    vehiculoId: z.number({ message: 'Selecciona un vehículo' }),
    fechaInicio: z.string().min(1, 'Indica la fecha de inicio'),
    fechaTermino: z.string().min(1, 'Indica la fecha de término')
//reglas adicionales
}).refine(d => d.fechaInicio >= fechaHoyISO(), {
    message: 'La fecha de inicio no puede ser anterior al día de hoy',
    path: ['fechaInicio']
}).refine(d => d.fechaTermino >= d.fechaInicio, {
    message: 'La fecha de término no puede ser anterior a la fecha de inicio',
    path: ['fechaTermino']
})

const mostrarForm = ref(false)
const errorForm = ref('')
const guardando = ref(false)

const form = reactive({
    clienteRut: '',
    clienteNombreCompleto: '',
    clienteTelefono: '',
    vehiculoId: undefined as number|undefined,
    fechaInicio: fechaHoyISO(),
    fechaTermino: fechaHoyISO()
})

function abrirNuevo() {
    form.clienteRut = ''
    form.clienteNombreCompleto = ''
    form.clienteTelefono = ''
    form.vehiculoId = undefined
    form.fechaInicio = fechaHoyISO()
    form.fechaTermino = fechaHoyISO()
    errorForm.value = ''
    mostrarForm.value = true
}

function cerrarForm() {
    mostrarForm.value = false
}

async function guardar() {
    guardando.value = true
    errorForm.value = ''
    try {
        await $fetch('/api/arriendos', { method: 'POST', body: form })
        cerrarForm()
        await refresh()
        await refreshVehiculos()
    } catch (err: any) {
        errorForm.value = getApiErrorMessage(err, 'No se pudo registrar el arriendo.')
    } finally {
        guardando.value = false
    }
}
</script>

<template>
    <div class="space-y-8">
        <section class="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
                <h1 class="text-3xl font-extrabold tracking-tight text-brand-blue sm:text-4xl">
                    Arriendos
                </h1>
                <p class="mt-3 max-w-2xl text-base leading-7 text-brand-gray/80">
                    Listado de arriendos vigentes e históricos.
                </p>
            </div>

            <UButton @click="abrirNuevo" variant="outline" color="neutral" icon="i-heroicons-plus"
                :ui="formBtnOutlineCTOUi">
                Nuevo Arriendo
            </UButton>
        </section>

        <section class="space-y-3">
            <NuxtLink v-for="arriendo in arriendos" :key="arriendo.id" :to="`/arriendos/${arriendo.id}`"
                class="block rounded-2xl border border-brand-border bg-white/95 p-4 transition-colors hover:bg-brand-cyan/5">
                <div class="flex flex-wrap items-start justify-between gap-3">
                    <div>
                        <p class="text-base font-bold text-brand-blue">
                            {{ arriendo.vehiculo?.marca }} {{ arriendo.vehiculo?.modelo }}
                            <span class="text-sm font-normal text-brand-gray/60">({{ arriendo.vehiculo?.patente }})</span>
                        </p>
                        <p class="text-sm text-brand-gray/70">
                            Cliente: {{ arriendo.clienteNombreCompleto }} — {{ arriendo.clienteRut }}
                        </p>
                        <p class="text-sm text-brand-gray/70">
                            {{ formatearFecha(arriendo.fechaInicio) }} → {{ formatearFecha(arriendo.fechaTermino) }}
                        </p>
                    </div>

                    <div class="text-right">
                        <span class="inline-flex rounded-full px-3 py-1 text-xs font-semibold"
                            :class="colorEstadoArriendo(arriendo)">
                            {{ estadoArriendo(arriendo) }}
                        </span>
                        <p class="mt-2 text-lg font-bold text-brand-blue">
                            ${{ arriendo.valorArriendo.toLocaleString('es-CL') }}
                        </p>
                    </div>
                </div>
            </NuxtLink>

            <p v-if="arriendos && arriendos.length === 0" class="text-sm text-brand-gray/60">
                Aún no hay arriendos registrados.
            </p>
        </section>
    </div>

    <!-- Modal nuevo arriendo -->
    <BaseFormModal v-model:open="mostrarForm" title="Nuevo Arriendo"
        description="Completa los datos del cliente y el vehículo a arrendar.">
        <UForm class="space-y-4" :state="form" :schema="schemaArriendo" @submit="guardar">
            <UFormField label="RUT del cliente" name="clienteRut">
                <UInput v-model="form.clienteRut" class="w-full" placeholder="Ej: 12345678-9" />
            </UFormField>

            <UFormField label="Nombre del cliente" name="clienteNombreCompleto">
                <UInput v-model="form.clienteNombreCompleto" class="w-full" placeholder="Ej: Juana Pérez" />
            </UFormField>

            <UFormField label="Teléfono del cliente" name="clienteTelefono">
                <UInput v-model="form.clienteTelefono" class="w-full" placeholder="Ej: +56 9 1234 5678" />
            </UFormField>

            <UFormField label="Vehículo (solo disponibles)" name="vehiculoId">
                <USelect v-model="form.vehiculoId"
                    :items="vehiculosDisponibles.map(v => ({ label: `${v.marca} ${v.modelo} - ${v.patente}`, value: v.id }))"
                    class="w-full" placeholder="Selecciona un vehículo disponible" />
            </UFormField>

            <div class="grid grid-cols-2 gap-4">
                <UFormField label="Fecha de inicio" name="fechaInicio">
                    <UInput v-model="form.fechaInicio" type="date" class="w-full" />
                </UFormField>

                <UFormField label="Fecha de término" name="fechaTermino">
                    <UInput v-model="form.fechaTermino" type="date" class="w-full" />
                </UFormField>
            </div>

            <UAlert v-if="errorForm" color="error" variant="soft" icon="i-heroicons-exclamation-circle"
                :title="errorForm" />

            <div class="flex justify-end gap-3 pt-2">
                <UButton type="button" color="neutral" variant="subtle" @click="cerrarForm">Cancelar</UButton>
                <UButton type="submit" color="neutral" :loading="guardando" :ui="formBtnCTOUi">Registrar Arriendo</UButton>
            </div>
        </UForm>
    </BaseFormModal>
</template>
