<script setup lang="ts">
// libreria para validacion de formularios
import { z } from 'zod'
import type { Arriendo } from '~/types/arriendo'

const route = useRoute()
const id = route.params.id

const { data: arriendo, refresh } = await useFetch<Arriendo>(`/api/arriendos/${id}`)
//fecha actual
function formatearFechaHora(fecha: string | null) {
    if (!fecha) return '—'
    return new Date(fecha).toLocaleString('es-CL')
}

function formatearFecha(fecha: string | null) {
    if (!fecha) return '—'
    return new Date(fecha).toLocaleDateString('es-CL')
}
//ver si el arriendo esta vigente o finalizado
const estado = computed(() => arriendo.value?.fechaHoraRecepcion ? 'Finalizado' : 'Vigente')

// Devuelve la fecha/hora actual en formato local (año,mes,dia,hora,minutos)
function fechaHoraActualLocal() {
    const ahora = new Date()
    const pad = (n: number) => String(n).padStart(2, '0')
    return `${ahora.getFullYear()}-${pad(ahora.getMonth() + 1)}-${pad(ahora.getDate())}T${pad(ahora.getHours())}:${pad(ahora.getMinutes())}`
}

// registrar entrega
// validar que se indique fecha/hora y foto de entrega
const schemaEntrega = z.object({
    fechaHoraEntrega: z.string().min(1, 'Indica la fecha y hora de entrega'),
    fotoEntrega: z.string({ message: 'Sube la fotografía de entrega' }).min(1, 'Sube la fotografía de entrega')
})

const mostrarFormEntrega = ref(false)
const errorEntrega = ref('')
const guardandoEntrega = ref(false)
const formEntrega = reactive({
    fechaHoraEntrega: '',
    fotoEntrega: null as string|null
})

//al hacer click en registrar entrega (limpiar formulario y abrir modal)
function abrirEntrega() {
    formEntrega.fechaHoraEntrega = fechaHoraActualLocal()
    formEntrega.fotoEntrega = null
    errorEntrega.value = ''
    mostrarFormEntrega.value = true
}

async function guardarEntrega() {
    guardandoEntrega.value = true
    errorEntrega.value = ''
    try {
        await $fetch(`/api/arriendos/${id}/entrega`, { method: 'PATCH', body: formEntrega })
        mostrarFormEntrega.value = false
        await refresh()
    } catch (err: any) {
        errorEntrega.value = getApiErrorMessage(err, 'No se pudo registrar la entrega.')
    } finally {
        guardandoEntrega.value = false
    }
}

// registrar recepción (devolución)
// validar que se indique fecha/hora y foto de recepción
const schemaRecepcion = z.object({
    fechaHoraRecepcion: z.string().min(1, 'Indica la fecha y hora de recepción'),
    fotoRecepcion: z.string({ message: 'Sube la fotografía de recepción' }).min(1, 'Sube la fotografía de recepción')
})

const mostrarFormRecepcion = ref(false)
const errorRecepcion = ref('')
const guardandoRecepcion = ref(false)
const formRecepcion = reactive({
    fechaHoraRecepcion: '',
    fotoRecepcion: null as string|null
})

function abrirRecepcion() {
    formRecepcion.fechaHoraRecepcion = fechaHoraActualLocal()
    formRecepcion.fotoRecepcion = null
    errorRecepcion.value = ''
    mostrarFormRecepcion.value = true
}

async function guardarRecepcion() {
    guardandoRecepcion.value = true
    errorRecepcion.value = ''
    try {
        await $fetch(`/api/arriendos/${id}/recepcion`, { method: 'PATCH', body: formRecepcion })
        mostrarFormRecepcion.value = false
        await refresh()
    } catch (err: any) {
        errorRecepcion.value = getApiErrorMessage(err, 'No se pudo registrar la devolución.')
    } finally {
        guardandoRecepcion.value = false
    }
}
</script>

<template>
    <div v-if="arriendo" class="space-y-8">
        <section class="flex flex-wrap items-start justify-between gap-3">
            <div>
                <NuxtLink to="/arriendos" class="text-sm text-brand-cyan hover:underline">
                    ← Volver a arriendos
                </NuxtLink>
                <h1 class="mt-2 text-3xl font-extrabold tracking-tight text-brand-blue sm:text-4xl">
                    {{ arriendo.vehiculo?.marca }} {{ arriendo.vehiculo?.modelo }} — {{ arriendo.vehiculo?.patente }}
                </h1>
            </div>
            <span class="inline-flex rounded-full px-3 py-1 text-sm font-semibold"
                :class="estado === 'Finalizado' ? 'bg-brand-gray/10 text-brand-gray' : 'bg-brand-green/10 text-brand-green'">
                {{ estado }}
            </span>
        </section>

        <section class="grid gap-4 md:grid-cols-2">
            <UCard class="border border-brand-border bg-white/95">
                <template #header>
                    <p class="font-bold text-brand-blue">Datos del cliente</p>
                </template>
                <p class="text-sm text-brand-gray/80">Nombre: {{ arriendo.clienteNombreCompleto }}</p>
                <p class="text-sm text-brand-gray/80">RUT: {{ arriendo.clienteRut }}</p>
                <p class="text-sm text-brand-gray/80">Teléfono: {{ arriendo.clienteTelefono }}</p>
            </UCard>

            <UCard class="border border-brand-border bg-white/95">
                <template #header>
                    <p class="font-bold text-brand-blue">Datos del arriendo</p>
                </template>
                <p class="text-sm text-brand-gray/80">Inicio planificado: {{ formatearFecha(arriendo.fechaInicio) }}</p>
                <p class="text-sm text-brand-gray/80">Término planificado: {{ formatearFecha(arriendo.fechaTermino) }}</p>
                <p class="text-sm text-brand-gray/80">Atendido por: {{ arriendo.usuario?.nombreCompleto }}</p>
                <p class="mt-2 text-lg font-bold text-brand-blue">
                    ${{ arriendo.valorArriendo.toLocaleString('es-CL') }}
                </p>
            </UCard>
        </section>

        <section class="grid gap-4 md:grid-cols-2">
            <UCard class="border border-brand-border bg-white/95">
                <template #header>
                    <div class="flex items-center justify-between">
                        <p class="font-bold text-brand-blue">Entrega del vehículo</p>
                        <UButton v-if="!arriendo.fechaHoraEntrega" size="xs" variant="soft" color="neutral"
                            icon="i-lucide-key-round" @click="abrirEntrega">
                            Registrar entrega
                        </UButton>
                    </div>
                </template>

                <div v-if="arriendo.fechaHoraEntrega" class="space-y-3">
                    <p class="text-sm text-brand-gray/80">
                        Fecha y hora: {{ formatearFechaHora(arriendo.fechaHoraEntrega) }}
                    </p>
                    <img v-if="arriendo.fotoEntrega" :src="arriendo.fotoEntrega" alt="Foto de entrega"
                        class="h-40 w-full rounded-lg object-cover" />
                </div>
                <p v-else class="text-sm text-brand-gray/60">Aún no se ha registrado la entrega.</p>
            </UCard>

            <UCard class="border border-brand-border bg-white/95">
                <template #header>
                    <div class="flex items-center justify-between">
                        <p class="font-bold text-brand-blue">Devolución del vehículo</p>
                        <UButton v-if="arriendo.fechaHoraEntrega && !arriendo.fechaHoraRecepcion" size="xs"
                            variant="soft" color="neutral" icon="i-lucide-rotate-ccw" @click="abrirRecepcion">
                            Registrar devolución
                        </UButton>
                    </div>
                </template>

                <div v-if="arriendo.fechaHoraRecepcion" class="space-y-3">
                    <p class="text-sm text-brand-gray/80">
                        Fecha y hora: {{ formatearFechaHora(arriendo.fechaHoraRecepcion) }}
                    </p>
                    <img v-if="arriendo.fotoRecepcion" :src="arriendo.fotoRecepcion" alt="Foto de recepción"
                        class="h-40 w-full rounded-lg object-cover" />
                </div>
                <p v-else class="text-sm text-brand-gray/60">Aún no se ha registrado la devolución.</p>
            </UCard>
        </section>
    </div>

    <!-- Modal registrar entrega -->
    <BaseFormModal v-model:open="mostrarFormEntrega" title="Registrar entrega del vehículo"
        description="Indica la fecha/hora en que el cliente recibió el vehículo y adjunta una fotografía.">
        <UForm class="space-y-4" :state="formEntrega" :schema="schemaEntrega" @submit="guardarEntrega">
            <UFormField label="Fecha y hora de entrega" name="fechaHoraEntrega">
                <UInput v-model="formEntrega.fechaHoraEntrega" type="datetime-local" class="w-full" />
            </UFormField>

            <UFormField label="Fotografía de entrega" name="fotoEntrega">
                <FotoUpload v-model="formEntrega.fotoEntrega" />
            </UFormField>

            <UAlert v-if="errorEntrega" color="error" variant="soft" icon="i-heroicons-exclamation-circle"
                :title="errorEntrega" />

            <div class="flex justify-end gap-3 pt-2">
                <UButton type="button" color="neutral" variant="subtle" @click="mostrarFormEntrega = false">Cancelar</UButton>
                <UButton type="submit" color="neutral" :loading="guardandoEntrega" :ui="formBtnCTOUi">Guardar</UButton>
            </div>
        </UForm>
    </BaseFormModal>

    <!-- Modal registrar recepción -->
    <BaseFormModal v-model:open="mostrarFormRecepcion" title="Registrar devolución del vehículo"
        description="Indica la fecha/hora en que el cliente devolvió el vehículo y adjunta una fotografía.">
        <UForm class="space-y-4" :state="formRecepcion" :schema="schemaRecepcion" @submit="guardarRecepcion">
            <UFormField label="Fecha y hora de recepción" name="fechaHoraRecepcion">
                <UInput v-model="formRecepcion.fechaHoraRecepcion" type="datetime-local" class="w-full" />
            </UFormField>

            <UFormField label="Fotografía de recepción" name="fotoRecepcion">
                <FotoUpload v-model="formRecepcion.fotoRecepcion" />
            </UFormField>

            <UAlert v-if="errorRecepcion" color="error" variant="soft" icon="i-heroicons-exclamation-circle"
                :title="errorRecepcion" />

            <div class="flex justify-end gap-3 pt-2">
                <UButton type="button" color="neutral" variant="subtle" @click="mostrarFormRecepcion = false">Cancelar</UButton>
                <UButton type="submit" color="neutral" :loading="guardandoRecepcion" :ui="formBtnCTOUi">Guardar</UButton>
            </div>
        </UForm>
    </BaseFormModal>
</template>
