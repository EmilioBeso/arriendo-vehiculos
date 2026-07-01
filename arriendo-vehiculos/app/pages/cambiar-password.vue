<script setup lang="ts">
import { z } from 'zod'

const schema = z.object({
    actual: z.string().min(1, 'Ingresa tu contraseña actual'),
    nueva: z.string().min(6, 'La nueva contraseña debe tener al menos 6 caracteres').max(20, 'La contraseña debe tener como máximo 20 caracteres'),
    confirmar: z.string().min(1, 'Confirma la nueva contraseña')
    // Validación de que la nueva contraseña y la confirmación coincidan
}).refine(datos => datos.nueva === datos.confirmar, {
    message: 'Las contraseñas no coinciden',
    path: ['confirmar']
})

const form = reactive({
    actual: '',
    nueva: '',
    confirmar: ''
})

const guardando = ref(false)
const errorForm = ref('')
const exito = ref(false)

async function guardar() {
    guardando.value = true
    errorForm.value = ''
    exito.value = false

    try {
        await $fetch('/api/auth/cambiar-password', {
            method: 'POST',
            body: { actual: form.actual, nueva: form.nueva }
        })
        exito.value = true
        form.actual = ''
        form.nueva = ''
        form.confirmar = ''
    } catch (err: any) {
        errorForm.value = getApiErrorMessage(err, 'No se pudo cambiar la contraseña.')
    } finally {
        guardando.value = false
    }
}
</script>

<template>
    <div class="max-w-md space-y-6">
        <div>
            <h1 class="text-3xl font-extrabold tracking-tight text-brand-blue">
                Cambiar contraseña
            </h1>
            <p class="mt-2 text-sm text-brand-gray/80">
                Actualiza la contraseña de tu cuenta.
            </p>
        </div>

        <UCard class="border border-brand-border bg-white/95">
            <UForm class="space-y-4" :state="form" :schema="schema" @submit="guardar">
                <UFormField label="Contraseña actual" name="actual">
                    <UInput v-model="form.actual" type="password" class="w-full" />
                </UFormField>

                <UFormField label="Nueva contraseña" name="nueva">
                    <UInput v-model="form.nueva" type="password" class="w-full" />
                </UFormField>

                <UFormField label="Confirmar nueva contraseña" name="confirmar">
                    <UInput v-model="form.confirmar" type="password" class="w-full" />
                </UFormField>

                <UAlert v-if="errorForm" color="error" variant="soft" icon="i-heroicons-exclamation-circle"
                    :title="errorForm" />
                <UAlert v-if="exito" color="success" variant="soft" icon="i-heroicons-check-circle"
                    title="Contraseña actualizada correctamente." />

                <UButton type="submit" :loading="guardando" class="bg-brand-blue text-white hover:bg-brand-blue/90">
                    Guardar contraseña
                </UButton>
            </UForm>
        </UCard>
    </div>
</template>
