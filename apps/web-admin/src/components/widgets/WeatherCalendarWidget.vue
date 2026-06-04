<template>
  <div class="weather-calendar-widget glass-card p-4">
    <div class="flex items-center justify-between mb-4">
      <div class="flex items-center gap-3">
        <div :class="['weather-icon w-12 h-12 rounded-xl flex items-center justify-center', modeClass]">
          <component :is="currentIcon" class="w-7 h-7 text-white" />
        </div>
        <div>
          <div class="text-sm text-slate-300">Clima</div>
          <div class="text-lg font-semibold text-white">{{ weatherSummary }}</div>
        </div>
      </div>

      <div class="flex items-center gap-3">
        <select v-model="mode" class="glass-input text-sm">
          <option value="sunny">Soleado</option>
          <option value="cloudy">Nublado</option>
          <option value="rain">Lluvia</option>
          <option value="storm">Tormenta</option>
          <option value="snow">Nieve</option>
          <option value="night">Noche</option>
        </select>
        <button class="glass-button" @click="randomize">Aleatorio</button>
      </div>
    </div>

    <div class="grid md:grid-cols-2 gap-4">
      <div class="weather-panel p-4 rounded-lg bg-gradient-to-br from-white/5 to-white/3">
        <div class="flex items-baseline gap-3">
          <div class="text-4xl font-bold text-white">{{ temp }}°C</div>
          <div class="text-sm text-slate-300">Humedad {{ humidity }}%</div>
        </div>
        <div class="mt-3 text-sm text-slate-300">{{ description }}</div>
        <div class="mt-4 relative">
          <div v-if="mode === 'rain'" class="raindrops" aria-hidden="true"></div>
          <CloudSnow v-if="mode === 'snow'" class="absolute left-1/3 text-white/90 w-4 h-4 animate-fall" aria-hidden="true" />
          <div v-if="mode === 'storm'" class="lightning" aria-hidden="true"></div>
        </div>
      </div>

      <div class="calendar-panel p-4 rounded-lg bg-gradient-to-br from-white/5 to-white/3">
        <div class="flex items-center justify-between mb-3">
          <div class="text-sm text-slate-300">Calendario</div>
          <div class="text-sm text-slate-300">{{ format(currentDate, 'LLLL yyyy', { locale: es }) }}</div>
        </div>
        <div class="grid grid-cols-7 gap-1 text-center text-sm">
          <div v-for="d in shortWeek" :key="d" class="text-xs text-slate-400">{{ d }}</div>
          <div v-for="cell in calendar" :key="cell.key" :class="['py-2 rounded', cell.isToday ? 'bg-indigo-600 text-white font-semibold' : 'text-slate-200']">
            <div class="text-sm">{{ cell.day }}</div>
            <div v-if="cell.events?.length" class="text-xs text-slate-300 mt-1">• {{ cell.events.length }} evento</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { format, startOfMonth, endOfMonth, eachDayOfInterval, getDay, isSameDay } from 'date-fns'
import { es } from 'date-fns/locale'
import { Sun, Cloud, CloudRain, Zap, CloudSnow, Moon } from 'lucide-vue-next'

const mode = ref<'sunny'|'cloudy'|'rain'|'storm'|'snow'|'night'>('sunny')
const temp = ref(24)
const humidity = ref(56)
const description = ref('Cielo despejado')
const currentDate = ref(new Date())

const currentIcon = computed(() => {
  switch (mode.value) {
    case 'sunny': return Sun
    case 'cloudy': return Cloud
    case 'rain': return CloudRain
    case 'storm': return Zap
    case 'snow': return CloudSnow
    case 'night': return Moon
  }
})

const modeClass = computed(() => {
  return {
    sunny: 'bg-yellow-500',
    cloudy: 'bg-slate-500',
    rain: 'bg-sky-500',
    storm: 'bg-violet-600',
    snow: 'bg-white/60',
    night: 'bg-indigo-800'
  }[mode.value]
})

function randomize() {
  const modes = ['sunny','cloudy','rain','storm','snow','night'] as const
  const pick = modes[Math.floor(Math.random()*modes.length)]
  mode.value = pick
  temp.value = Math.round( (Math.random()*18) + (pick === 'night' ? 12 : 8) )
  humidity.value = Math.round(Math.random()*60 + 20)
  description.value = {
    sunny: 'Soleado y agradable',
    cloudy: 'Nubes dispersas',
    rain: 'Llovizna ligera',
    storm: 'Tormenta con rayos',
    snow: 'Nevadas suaves',
    night: 'Cielo nocturno'
  }[pick]
}

const weatherSummary = computed(() => `${description.value} · ${temp.value}°`)

// Calendar building (simple month view with mock events)
const calendar = ref<any[]>([])
const shortWeek = ['Lun','Mar','Mié','Jue','Vie','Sáb','Dom']

function buildCalendar(date = new Date()) {
  const start = startOfMonth(date)
  const end = endOfMonth(date)
  const days = eachDayOfInterval({ start, end })
  const cells: any[] = []

  // pad start to Monday
  const firstWeekday = getDay(start) // 0 (Sun) - 6
  const pad = (firstWeekday + 6) % 7
  for (let i=0;i<pad;i++) cells.push({ key: `p${i}`, day: '', isPad: true })

  days.forEach(d => {
    const isToday = isSameDay(d, new Date())
    const events = Math.random() > 0.85 ? [{ title: 'Evento demo' }] : []
    cells.push({ key: d.toISOString(), day: d.getDate(), date: d, isToday, events })
  })

  calendar.value = cells
}

onMounted(() => {
  buildCalendar(currentDate.value)
})
</script>

<style scoped>
.weather-calendar-widget { }
.weather-icon { box-shadow: 0 6px 18px rgba(2,6,23,0.6); }
.raindrops { position: relative; height: 80px; overflow: hidden; }
.raindrops::before { content: ''; position: absolute; left: 10%; width: 2px; height: 120%; background: linear-gradient(180deg, rgba(255,255,255,0.12), rgba(255,255,255,0.02)); transform: rotate(-12deg); animation: drop 1s linear infinite; }
@keyframes drop { 0% { transform: translateY(-30%) rotate(-12deg) } 100% { transform: translateY(80%) rotate(-12deg) } }
@keyframes fall { 0% { transform: translateY(-20%) } 100% { transform: translateY(120%) } }
.lightning::after { content: ''; position: absolute; left: 50%; top: 10%; width: 2px; height: 60px; background: linear-gradient(180deg, rgba(255,255,255,0.9), rgba(255,255,255,0.2)); box-shadow: 0 0 18px rgba(255,255,255,0.6); animation: flash 2s ease-in-out infinite; }
@keyframes flash { 0% { opacity: 0 } 45% { opacity: 1 } 55% { opacity: 0 } 100% { opacity: 0 } }

/* small utilities to keep colors readable */
.bg-yellow-500 { background: linear-gradient(90deg,#f59e0b,#f97316) }
.bg-slate-500 { background: linear-gradient(90deg,#64748b,#475569) }
.bg-sky-500 { background: linear-gradient(90deg,#38bdf8,#0ea5e9) }
.bg-violet-600 { background: linear-gradient(90deg,#7c3aed,#6d28d9) }
.bg-white\/60 { background: rgba(255,255,255,0.6) }
.bg-indigo-800 { background: linear-gradient(90deg,#3730a3,#312e81) }

.animate-fall { animation: fall 5s linear infinite }

</style>
