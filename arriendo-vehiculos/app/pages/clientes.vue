<script setup lang="ts">
interface ClienteResumen {
    rut: string
    nombreCompleto: string
    telefono: string
    cantidadArriendos: number
}

const { data: clientes } = await useFetch<ClienteResumen[]>('/api/clientes')
</script>

<template>
    <div class="space-y-8">
        <section>
            <h1 class="text-3xl font-extrabold tracking-tight text-brand-blue sm:text-4xl">
                Clientes
            </h1>
            <p class="mt-3 max-w-2xl text-base leading-7 text-brand-gray/80">
                Clientes que han registrado al menos un arriendo. Para registrar un cliente nuevo, crea un nuevo
                arriendo.
            </p>
        </section>

        <section class="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <NuxtLink v-for="cliente in clientes" :key="cliente.rut" :to="`/clientes/${cliente.rut}`"
                class="block rounded-2xl border border-brand-border bg-white/95 p-4 transition-colors hover:bg-brand-cyan/5">
                <p class="text-lg font-bold text-brand-blue">{{ cliente.nombreCompleto }}</p>
                <p class="text-sm text-brand-gray/70">RUT: {{ cliente.rut }}</p>
                <p class="text-sm text-brand-gray/70">Teléfono: {{ cliente.telefono }}</p>
                <p class="mt-2 text-sm font-semibold text-brand-cyan">
                    {{ cliente.cantidadArriendos }} arriendo(s)
                </p>
            </NuxtLink>

            <p v-if="clientes && clientes.length === 0" class="text-sm text-brand-gray/60">
                Aún no hay clientes registrados.
            </p>
        </section>
    </div>
</template>
