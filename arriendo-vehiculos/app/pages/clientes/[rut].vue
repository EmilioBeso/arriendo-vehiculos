<script setup lang="ts">
import { z } from 'zod'
import type { Arriendo } from '~/types/arriendo'

interface ClienteDetalle {
    rut: string
    nombreCompleto: string
    telefono: string
    arriendos: Arriendo[]
}

const route = useRoute()
const rut = route.params.rut as string

//se trae la información del cliente y sus arriendos
const { data: cliente, refresh } = await useFetch<ClienteDetalle>(`/api/clientes/${rut}`)

const vigentes = computed(() => cliente.value?.arriendos.filter(a => !a.fechaHoraRecepcion) ?? []) //sigue vigente
const historicos = computed(() => cliente.value?.arriendos.filter(a => a.fechaHoraRecepcion) ?? []) //es historico

function formatearFecha(fecha: string | null) {
    if (!fecha) return '—'
    return new Date(fecha).toLocaleDateString('es-CL')
}

// Validación del formulario de edición de cliente
const schemaEditar = z.object({
    nombreCompleto: z.string().min(2, 'Ingresa el nombre del cliente'),
    telefono: z.string().min(5, 'Ingresa el teléfono del cliente')
})

const mostrarForm = ref(false)
const errorForm = ref('')
const guardando = ref(false)
const form = reactive({ nombreCompleto: '', telefono: '' })

// abrir modal de edición y rellenar formulario con datos actuales del cliente
function abrirEditar() {
    form.nombreCompleto = cliente.value?.nombreCompleto ?? ''
    form.telefono = cliente.value?.telefono ?? ''
    errorForm.value = ''
    mostrarForm.value = true
}

async function guardar() {
    guardando.value = true
    errorForm.value = ''
    try {
        await $fetch(`/api/clientes/${rut}`, { method: 'PATCH', body: form })
        mostrarForm.value = false
        await refresh()
    } catch (err: any) {
        errorForm.value = getApiErrorMessage(err, 'No se pudo actualizar el cliente.')
    } finally {
        guardando.value = false
    }
}
</script>

<template>
    <div v-if="cliente" class="space-y-8">
        <section class="flex flex-wrap items-start justify-between gap-3">
            <div>
                <NuxtLink to="/clientes" class="text-sm text-brand-cyan hover:underline">
                    ← Volver a clientes
                </NuxtLink>
                <h1 class="mt-2 text-3xl font-extrabold tracking-tight text-brand-blue sm:text-4xl">
                    {{ cliente.nombreCompleto }}
                </h1>
                <p class="mt-1 text-sm text-brand-gray/70">
                    RUT: {{ cliente.rut }} — Teléfono: {{ cliente.telefono }}
                </p>
            </div>
            <UButton icon="i-lucide-pencil" size="xs" variant="soft" color="neutral" @click="abrirEditar">
                Editar datos
            </UButton>
        </section>

        <section>
            <h2 class="text-xl font-bold text-brand-blue">Arriendos vigentes</h2>
            <div class="mt-3 space-y-3">
                <NuxtLink v-for="arriendo in vigentes" :key="arriendo.id" :to="`/arriendos/${arriendo.id}`"
                    class="block rounded-2xl border border-brand-border bg-white/95 p-4 transition-colors hover:bg-brand-cyan/5">
                    <p class="font-semibold text-brand-blue">
                        {{ arriendo.vehiculo?.marca }} {{ arriendo.vehiculo?.modelo }} ({{ arriendo.vehiculo?.patente }})
                    </p>
                    <p class="text-sm text-brand-gray/70">
                        {{ formatearFecha(arriendo.fechaInicio) }} → {{ formatearFecha(arriendo.fechaTermino) }}
                        — ${{ arriendo.valorArriendo.toLocaleString('es-CL') }}
                    </p>
                </NuxtLink>
                <p v-if="vigentes.length === 0" class="text-sm text-brand-gray/60">Sin arriendos vigentes.</p>
            </div>
        </section>

        <section>
            <h2 class="text-xl font-bold text-brand-blue">Historial de arriendos</h2>
            <div class="mt-3 space-y-3">
                <NuxtLink v-for="arriendo in historicos" :key="arriendo.id" :to="`/arriendos/${arriendo.id}`"
                    class="block rounded-2xl border border-brand-border bg-white/95 p-4 transition-colors hover:bg-brand-cyan/5">
                    <p class="font-semibold text-brand-blue">
                        {{ arriendo.vehiculo?.marca }} {{ arriendo.vehiculo?.modelo }} ({{ arriendo.vehiculo?.patente }})
                    </p>
                    <p class="text-sm text-brand-gray/70">
                        {{ formatearFecha(arriendo.fechaInicio) }} → {{ formatearFecha(arriendo.fechaTermino) }}
                        — ${{ arriendo.valorArriendo.toLocaleString('es-CL') }}
                    </p>
                </NuxtLink>
                <p v-if="historicos.length === 0" class="text-sm text-brand-gray/60">Sin arriendos históricos.</p>
            </div>
        </section>
    </div>

    <!-- Modal editar cliente -->
    <BaseFormModal v-model:open="mostrarForm" title="Editar datos del cliente"
        description="Estos datos se actualizarán en todos los arriendos de este cliente.">
        <UForm class="space-y-4" :state="form" :schema="schemaEditar" @submit="guardar">
            <UFormField label="Nombre completo" name="nombreCompleto">
                <UInput v-model="form.nombreCompleto" class="w-full" />
            </UFormField>

            <UFormField label="Teléfono" name="telefono">
                <UInput v-model="form.telefono" class="w-full" />
            </UFormField>

            <UAlert v-if="errorForm" color="error" variant="soft" icon="i-heroicons-exclamation-circle"
                :title="errorForm" />

            <div class="flex justify-end gap-3 pt-2">
                <UButton type="button" color="neutral" variant="subtle" @click="mostrarForm = false">Cancelar</UButton>
                <UButton type="submit" color="neutral" :loading="guardando" :ui="formBtnCTOUi">Guardar</UButton>
            </div>
        </UForm>
    </BaseFormModal>
</template>
