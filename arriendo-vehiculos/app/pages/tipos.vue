<script setup lang="ts">
import { z } from 'zod'
import type { Tipo } from '~/types/tipo'
// solo el administrador puede acceder a esta página
definePageMeta({
    middleware: ['admin']
})

const { data: tipos, refresh } = await useFetch<Tipo[]>('/api/tipos')

const schemaTipo = z.object({
    nombre: z.string().min(2, 'Ingresa un nombre').max(40),
    valorArriendoDiario: z.number({ message: 'Ingresa un valor numérico' }).min(1, 'El valor diario debe ser mayor a 0')
})

// UI de los botones de los formularios
const mostrarForm = ref(false)
const errorForm = ref('')
const guardando = ref(false)
const tipoEditando = ref<Tipo|null>(null)

const form = reactive({
    nombre: '',
    valorArriendoDiario: 0
})

function abrirNuevo() {
    tipoEditando.value = null
    form.nombre = ''
    form.valorArriendoDiario = 0
    errorForm.value = ''
    mostrarForm.value = true
}

function abrirEditar(tipo: Tipo) {
    tipoEditando.value = tipo
    form.nombre = tipo.nombre
    form.valorArriendoDiario = tipo.valorArriendoDiario
    errorForm.value = ''
    mostrarForm.value = true
}

function cerrarForm() {
    mostrarForm.value = false
    tipoEditando.value = null
}

async function guardar() {
    guardando.value = true
    errorForm.value = ''
    try {
        // si estamos editando, hacemos PATCH, si no, hacemos POST
        if (tipoEditando.value) {
            await $fetch(`/api/tipos/${tipoEditando.value.id}`, { method: 'PATCH', body: form })
        } else {
            // si es null, es un nuevo tipo, hacemos POST
            await $fetch('/api/tipos', { method: 'POST', body: form })
        }
        cerrarForm()
        await refresh()
    } catch (err: any) {
        errorForm.value = getApiErrorMessage(err, 'No se pudo guardar el tipo de vehículo.')
    } finally {
        guardando.value = false
    }
}

// borrar tipo de vehículo
const mostrarConfirmBorrar = ref(false)
const borrando = ref(false)
const errorBorrar = ref('')
const tipoBorrar = ref<Tipo|null>(null)

function confirmarBorrar(tipo: Tipo) {
    tipoBorrar.value = tipo
    errorBorrar.value = ''
    mostrarConfirmBorrar.value = true
}

function cerrarConfirmBorrar() {
    mostrarConfirmBorrar.value = false
    tipoBorrar.value = null
}

async function borrar() {
    borrando.value = true
    errorBorrar.value = ''
    try {
        await $fetch(`/api/tipos/${tipoBorrar.value?.id}`, { method: 'DELETE' })
        cerrarConfirmBorrar()
        await refresh()
    } catch (err: any) {
        errorBorrar.value = getApiErrorMessage(err, 'No se pudo eliminar el tipo de vehículo.')
    } finally {
        borrando.value = false
    }
}
</script>

<template>
    <div class="space-y-8">
        <section class="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
                <h1 class="text-3xl font-extrabold tracking-tight text-brand-blue sm:text-4xl">
                    Tipos de vehículo
                </h1>
                <p class="mt-3 max-w-2xl text-base leading-7 text-brand-gray/80">
                    Administra los tipos de vehículo y su tarifa de arriendo por dia.
                </p>
            </div>

            <UButton @click="abrirNuevo" variant="outline" color="neutral" icon="i-heroicons-plus"
                :ui="formBtnOutlineCTOUi">
                Agregar Tipo
            </UButton>
        </section>

        <section class="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <UCard v-for="tipo in tipos" :key="tipo.id" class="border border-brand-border bg-white/95">
                <p class="text-lg font-bold text-brand-blue">{{ tipo.nombre }}</p>
                <p class="mt-1 text-sm text-brand-gray/70">
                    ${{ tipo.valorArriendoDiario.toLocaleString('es-CL') }} / día
                </p>

                <div class="mt-4 flex justify-end gap-2">
                    <UButton icon="i-lucide-pencil" size="xs" variant="soft" color="neutral"
                        @click="abrirEditar(tipo)">
                        Editar
                    </UButton>
                    <UButton icon="i-lucide-trash-2" size="xs" variant="soft" :ui="formBtnError"
                        @click="confirmarBorrar(tipo)">
                        Borrar
                    </UButton>
                </div>
            </UCard>
        </section>
    </div>

    <!-- Modal nuevo/editar -->
    <BaseFormModal v-model:open="mostrarForm" :title="tipoEditando ? 'Editar Tipo de Vehículo' : 'Agregar Tipo de Vehículo'"
        description="Indica el nombre del tipo y su tarifa de arriendo.">
        <UForm class="space-y-4" :state="form" :schema="schemaTipo" @submit="guardar">
            <UFormField label="Nombre" name="nombre">
                <UInput v-model="form.nombre" class="w-full" placeholder="Ej: SUV" />
            </UFormField>

            <UFormField label="Valor de arriendo diario (CLP)" name="valorArriendoDiario">
                <UInput v-model.number="form.valorArriendoDiario" type="number" class="w-full" placeholder="Ej: 25000" />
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
    <BaseFormModal v-model:open="mostrarConfirmBorrar" title="Borrar Tipo de Vehículo" :description="tipoBorrar
        ? `¿Estás seguro que deseas borrar el tipo '${tipoBorrar.nombre}'? Esta acción no se puede deshacer.`
        : ''">
        <div class="space-y-4">
            <UAlert v-if="errorBorrar" color="error" variant="soft" icon="i-heroicons-exclamation-circle"
                :title="errorBorrar" />
            <div class="flex justify-end gap-3 pt-2">
                <UButton type="button" color="neutral" variant="subtle" @click="cerrarConfirmBorrar">Cancelar</UButton>
                <UButton type="button" icon="i-lucide-trash-2" :loading="borrando" :ui="formBtnError"
                    @click="borrar">Borrar Tipo</UButton>
            </div>
        </div>
    </BaseFormModal>
</template>
