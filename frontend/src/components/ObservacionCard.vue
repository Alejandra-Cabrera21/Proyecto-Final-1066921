<template>
  <div class="card">
    <div class="card-head">
      <div class="left">
        <span class="tipo">{{ tipoEmoji }} {{ tipoLabel }}</span>
        <h3 class="nombre">{{ obs.objeto }}</h3>
      </div>
      <div class="right">
        <span class="mag" v-if="obs.magnitud != null">{{ obs.magnitud }} mag</span>
        <button class="del" @click="$emit('eliminar', obs._id)">✕</button>
      </div>
    </div>

    <div class="meta">
      <span v-if="obs.constelacion">♦ {{ obs.constelacion }}</span>
      <span v-if="obs.ra">AR {{ obs.ra }}</span>
      <span v-if="obs.dec">Dec {{ obs.dec }}</span>
    </div>

    <div class="info">
      <span>🔭 {{ obs.instrumento }}{{ obs.aumento ? ' · ' + obs.aumento : '' }}</span>
      <span>📍 {{ obs.ubicacion }}{{ obs.altitud_m ? ' · ' + obs.altitud_m + 'm' : '' }}</span>
    </div>

    <div class="seeing-row">
      <span class="see-label">Seeing</span>
      <span v-for="i in 5" :key="'s'+i" class="circle" :class="{ filled: i <= obs.seeing }"></span>
      <span class="see-label" style="margin-left:10px">Transp.</span>
      <span v-for="i in 5" :key="'t'+i" class="circle transp" :class="{ filled: i <= obs.transparencia }"></span>
      <span class="cielo" :class="obs.condiciones_cielo">{{ obs.condiciones_cielo }}</span>
    </div>

    <p class="notas" v-if="obs.notas">{{ obs.notas }}</p>

    <div class="foot">
      <span class="fecha">{{ fechaFormateada }}</span>
      <span class="id">{{ obs._id?.slice(-6) }}</span>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
const props = defineProps({ obs: Object })
defineEmits(['eliminar'])

const tipos = {
  planeta:         { emoji: '🪐', label: 'Planeta' },
  nebulosa:        { emoji: '🌫', label: 'Nebulosa' },
  galaxia:         { emoji: '🌀', label: 'Galaxia' },
  cumulo_globular: { emoji: '✨', label: 'Cúmulo' },
  luna:            { emoji: '🌕', label: 'Luna' },
  cometa:          { emoji: '☄️', label: 'Cometa' },
  estrella:        { emoji: '⭐', label: 'Estrella' },
  otro:            { emoji: '🔭', label: 'Otro' }
}

const tipoEmoji = computed(() => (tipos[props.obs.tipo] || tipos.otro).emoji)
const tipoLabel = computed(() => (tipos[props.obs.tipo] || tipos.otro).label)

const fechaFormateada = computed(() => {
  if (!props.obs.fecha_observacion) return ''
  return new Date(props.obs.fecha_observacion).toLocaleDateString('es-GT', {
    day: '2-digit', month: 'short', year: 'numeric'
  })
})
</script>

<style scoped>
.card {
  background: var(--bg2);
  border: 1px solid var(--border);
  border-radius: 10px;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.card:hover { border-color: var(--accent); }

.card-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 8px; }
.left { display: flex; flex-direction: column; gap: 2px; }
.tipo { font-size: 11px; color: var(--text2); text-transform: uppercase; letter-spacing: 0.5px; }
.nombre { font-size: 16px; font-weight: 600; color: var(--text); }
.right { display: flex; align-items: center; gap: 8px; flex-shrink: 0; }
.mag { font-size: 12px; color: var(--accent); font-weight: 600; background: var(--bg); padding: 2px 8px; border-radius: 12px; border: 1px solid var(--border); }
.del { background: none; color: var(--text2); font-size: 12px; padding: 4px 6px; border-radius: 4px; transition: color .15s; }
.del:hover { color: var(--red); }

.meta { display: flex; gap: 12px; font-size: 12px; color: var(--accent); flex-wrap: wrap; }
.info { display: flex; flex-direction: column; gap: 3px; font-size: 12px; color: var(--text2); }

.seeing-row { display: flex; align-items: center; gap: 4px; flex-wrap: wrap; }
.see-label { font-size: 10px; color: var(--text2); text-transform: uppercase; letter-spacing: 0.5px; }
.circle { width: 9px; height: 9px; border-radius: 50%; border: 1px solid var(--border); background: var(--bg); display: inline-block; }
.circle.filled { background: var(--accent); border-color: var(--accent); }
.circle.transp.filled { background: var(--green); border-color: var(--green); }
.cielo { margin-left: auto; font-size: 10px; padding: 2px 8px; border-radius: 10px; text-transform: uppercase; letter-spacing: 0.5px; }
.cielo.excelente { background: #e8f5ec; color: var(--green); }
.cielo.bueno     { background: #e8f0e8; color: #4a6a50; }
.cielo.regular   { background: #f5ede0; color: #8a6030; }
.cielo.malo      { background: #f5e8e8; color: var(--red); }

.notas { font-size: 12px; color: var(--text2); line-height: 1.6; display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }

.foot { display: flex; justify-content: space-between; padding-top: 8px; border-top: 1px solid var(--border); font-size: 11px; color: var(--text2); }
</style>
