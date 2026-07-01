<script setup lang="ts">

const ruta = defineModel<string|null>({default:null})

const props = defineProps<{
    label?: string
}>()

// estados de la subida de la foto
const archivo = ref<File|null>(null)
const subiendo = ref(false)
const errorSubida = ref('')

watch(archivo, async (nuevoArchivo) => {
    if (!nuevoArchivo) return

    subiendo.value = true
    errorSubida.value = ''
    // por si ocurre un error se usa try para que la pagina no se caiga
    try {
        // hacemos que el archivo se cambie a un FormData para poder enviarlo al backend
        const formData = new FormData()
        formData.append('file', nuevoArchivo)
        //se manda usando post
        const respuesta = await $fetch<{ ruta: string }>('/api/upload', {
            method: 'POST',
            body: formData,
        })

        ruta.value = respuesta.ruta
    } catch (err: any) {
        errorSubida.value = getApiErrorMessage(err, 'No se pudo subir la fotografia.')
        archivo.value = null
        ruta.value = null
    } finally {
        subiendo.value = false
    }
})

function quitarFoto() {
    archivo.value = null
    ruta.value = null
}
</script>

<template>
    <div class="space-y-2">
        <UFileUpload v-if="!ruta" v-model="archivo" accept="image/png,image/jpeg,image/webp"
            :label="props.label ?? 'Arrastra una foto para elegirla'"
            description="JPG, PNG o WEBP" icon="i-lucide-image" :disabled="subiendo" class="w-full min-h-36" />

        <div v-else class="flex items-center gap-3 rounded-lg border border-brand-border bg-white p-3">
            <img :src="ruta" alt="Fotografía cargada" class="h-16 w-16 rounded-md object-cover" />
            <span class="flex-1 text-sm text-brand-gray/70">Fotografía cargada</span>
            <UButton type="button" icon="i-lucide-x" size="xs" color="neutral" variant="subtle"
                @click="quitarFoto">
                Quitar
            </UButton>
        </div>

        <p v-if="subiendo" class="text-xs text-brand-gray/60">Subiendo fotografia...</p>
        <p v-if="errorSubida" class="text-xs text-brand-red">{{ errorSubida }}</p>
    </div>
</template>
