<template>
  <div class="bg-app min-h-screen px-4 py-10 sm:px-6 lg:px-10">
    <section class="glass-panel mb-8 grid gap-6 p-8 xl:grid-cols-[1.5fr_auto]">
      <div>
        <p class="text-sm uppercase tracking-[0.3em] text-slate-400">Resumen general</p>
        <h2 class="mt-3 text-4xl font-extrabold text-white">Dashboard NEXA</h2>
        <p class="mt-4 max-w-2xl text-slate-300">Panel oscuro glassmorphism con métricas mock y diseño moderno.</p>
      </div>
      <button class="glass-button self-start">Generar informe</button>
    </section>

    <section class="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
      <article class="glass-card p-6">
        <div class="flex items-center justify-between gap-4">
          <Home class="h-6 w-6 text-[#8b5cf6]" />
          <span class="rounded-full bg-[#4F46E5]/15 px-3 py-1 text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-[#c7d2fe]">Productos</span>
        </div>
        <p class="mt-8 text-3xl font-extrabold text-white">128</p>
        <p class="mt-3 text-sm text-slate-400">Productos disponibles</p>
      </article>

      <article class="glass-card p-6">
        <div class="flex items-center justify-between gap-4">
          <TrendingUp class="h-6 w-6 text-[#38bdf8]" />
          <span class="rounded-full bg-sky-500/15 px-3 py-1 text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-sky-100">Inventario</span>
        </div>
        <p class="mt-8 text-3xl font-extrabold text-white">$24.560</p>
        <p class="mt-3 text-sm text-slate-400">Valor total del inventario</p>
      </article>

      <article class="glass-card p-6">
        <div class="flex items-center justify-between gap-4">
          <AlertTriangle class="h-6 w-6 text-[#f59e0b]" />
          <span class="rounded-full bg-amber-500/15 px-3 py-1 text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-amber-100">Stock bajo</span>
        </div>
        <p class="mt-8 text-3xl font-extrabold text-white">8</p>
        <p class="mt-3 text-sm text-slate-400">Productos con stock crítico</p>
      </article>

      <article class="glass-card p-6">
        <div class="flex items-center justify-between gap-4">
          <Users class="h-6 w-6 text-[#22c55e]" />
          <span class="rounded-full bg-emerald-500/15 px-3 py-1 text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-emerald-100">Chats</span>
        </div>
        <p class="mt-8 text-3xl font-extrabold text-white">34</p>
        <p class="mt-3 text-sm text-slate-400">Conversaciones hoy</p>
      </article>
    </section>

    <section class="mt-6 grid gap-5 xl:grid-cols-3">
      <article class="glass-card p-6">
        <div class="flex items-center justify-between gap-4">
          <ClipboardList class="h-6 w-6 text-[#8b5cf6]" />
          <span class="rounded-full bg-[#4F46E5]/15 px-3 py-1 text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-[#c7d2fe]">Resumen</span>
        </div>
        <div class="mt-6 space-y-4 text-slate-300">
          <div class="flex justify-between"><span>Pedidos activos</span><span>58</span></div>
          <div class="flex justify-between"><span>Clientes recientes</span><span>482</span></div>
          <div class="flex justify-between"><span>SKU destacado</span><span class="text-white">NEXA-124</span></div>
        </div>
      </article>

      <article class="glass-card p-6">
        <div class="flex items-center justify-between gap-4">
          <MessageSquare class="h-6 w-6 text-[#38bdf8]" />
          <span class="rounded-full bg-sky-500/15 px-3 py-1 text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-sky-100">Ventas</span>
        </div>
        <ul class="mt-6 space-y-3 text-slate-200">
          <li class="rounded-3xl border border-white/10 bg-white/5 p-4">
            <div class="flex items-center justify-between"><span class="font-semibold">Carla Mendoza</span><span>$190</span></div>
            <p class="mt-2 text-sm text-slate-400">En camino</p>
          </li>
          <li class="rounded-3xl border border-white/10 bg-white/5 p-4">
            <div class="flex items-center justify-between"><span class="font-semibold">Martín Rojas</span><span>$325</span></div>
            <p class="mt-2 text-sm text-slate-400">Pagado</p>
          </li>
          <li class="rounded-3xl border border-white/10 bg-white/5 p-4">
            <div class="flex items-center justify-between"><span class="font-semibold">Gustavo P.</span><span>$145</span></div>
            <p class="mt-2 text-sm text-slate-400">Empacado</p>
          </li>
        </ul>
      </article>

      <article class="glass-card p-6">
        <div class="flex items-center justify-between gap-4">
          <ShieldCheck class="h-6 w-6 text-[#22c55e]" />
          <span class="rounded-full bg-emerald-500/15 px-3 py-1 text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-emerald-100">Tareas</span>
        </div>
        <ul class="mt-6 space-y-3 text-slate-200">
          <li class="flex items-center justify-between rounded-3xl border border-white/10 bg-white/5 px-4 py-4">
            <span>Revisar stock crítico</span>
            <span class="text-amber-300">Urgente</span>
          </li>
          <li class="flex items-center justify-between rounded-3xl border border-white/10 bg-white/5 px-4 py-4">
            <span>Responder chats prioritarios</span>
            <span class="text-cyan-300">En progreso</span>
          </li>
          <li class="flex items-center justify-between rounded-3xl border border-white/10 bg-white/5 px-4 py-4">
            <span>Publicar nuevo informe</span>
            <span class="text-slate-400">Pendiente</span>
          </li>
        </ul>
      </article>
    </section>
  </div>
</template>

<script setup lang="ts">
import { Home, TrendingUp, AlertTriangle, Users, ClipboardList, MessageSquare, ShieldCheck } from 'lucide-vue-next'
</script>
