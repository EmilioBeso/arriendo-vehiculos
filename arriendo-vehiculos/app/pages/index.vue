<script setup lang="ts">
import type { Vehiculo } from '~/types/vehiculo'
import type { Arriendo } from '~/types/arriendo'

const { user } = useUserSession()

const { data: vehiculos } = await useFetch<Vehiculo[]>('/api/vehiculos')
const { data: arriendos } = await useFetch<Arriendo[]>('/api/arriendos')

const totalVehiculos = computed(() => vehiculos.value?.length ?? 0)
const disponibles = computed(() => vehiculos.value?.filter(v => v.estado === 'disponible').length ?? 0)
const arrendados = computed(() => vehiculos.value?.filter(v => v.estado === 'arrendado').length ?? 0)
const enMantencion = computed(() => vehiculos.value?.filter(v => v.estado === 'en mantenimiento').length ?? 0)

const arriendosVigentes = computed(() =>
    arriendos.value?.filter(a => !a.fechaHoraRecepcion).length ?? 0
)
</script>

<template>
    <div class="space-y-8">
        <section>
            <h1 class="text-3xl font-extrabold tracking-tight text-brand-blue sm:text-4xl">
                Hola, {{ user?.nombreCompleto }}
            </h1>
            <p class="mt-2 text-base text-brand-gray/80">
                Resumen general del sistema de arriendo de vehículos.
            </p>
        </section>

        <section class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <UCard class="border border-brand-border bg-white/95">
                <p class="text-sm text-brand-gray/70">Vehículos en flota</p>
                <p class="mt-1 text-3xl font-bold text-brand-blue">{{ totalVehiculos }}</p>
            </UCard>

            <UCard class="border border-brand-border bg-white/95">
                <p class="text-sm text-brand-gray/70">Disponibles</p>
                <p class="mt-1 text-3xl font-bold text-brand-green">{{ disponibles }}</p>
            </UCard>

            <UCard class="border border-brand-border bg-white/95">
                <p class="text-sm text-brand-gray/70">Arrendados</p>
                <p class="mt-1 text-3xl font-bold text-brand-cyan">{{ arrendados }}</p>
            </UCard>

            <UCard class="border border-brand-border bg-white/95">
                <p class="text-sm text-brand-gray/70">En mantenimiento</p>
                <p class="mt-1 text-3xl font-bold text-brand-yellow">{{ enMantencion }}</p>
            </UCard>
        </section>

        <section class="grid gap-4 sm:grid-cols-2">
            <UCard class="border border-brand-border bg-white/95">
                <p class="text-sm text-brand-gray/70">Arriendos vigentes</p>
                <p class="mt-1 text-3xl font-bold text-brand-blue">{{ arriendosVigentes }}</p>
            </UCard>

            <UCard class="border border-brand-border bg-white/95">
                <p class="text-sm text-brand-gray/70">Total de arriendos registrados</p>
                <p class="mt-1 text-3xl font-bold text-brand-blue">{{ arriendos?.length ?? 0 }}</p>
            </UCard>
        </section>
    </div>
</template>
