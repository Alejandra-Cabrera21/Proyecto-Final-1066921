<template>
  <div id="root">
    <StatusBar />

    <!-- Header -->
    <header class="header">
      <div class="inner">
        <div>
          <h1 class="h-title">Bitácora Astronómica</h1>
          <p class="h-sub">Vue · Flask · MongoDB · Docker</p>
        </div>
        <div class="counters">
          <div class="counter">
            <span class="c-num">{{ stats.total ?? 0 }}</span>
            <span class="c-label">Observaciones</span>
          </div>
          <div class="counter">
            <span class="c-num">{{ stats.objetos_unicos ?? 0 }}</span>
            <span class="c-label">Objetos únicos</span>
          </div>
          <div class="counter">
            <span class="c-num">{{ stats.seeing_promedio ?? 0 }}</span>
            <span class="c-label">Seeing prom.</span>
          </div>
        </div>
      </div>
    </header>

    <main class="main">

      <!-- Formulario -->
      <section class="section">
        <h2 class="section-title">Registrar observación</h2>
        <form @submit.prevent="registrar">
          <div class="grid">
            <div class="field">
              <label>Objeto celeste *</label>
              <input v-model="form.objeto" placeholder="Ej: M31 - Andrómeda" class="inp" required />
            </div>
            <div class="field">
              <label>Tipo *</label>
              <select v-model="form.tipo" class="inp" required>
                <option value="">Seleccionar...</option>
                <option value="planeta">🪐 Planeta</option>
                <option value="nebulosa">🌫 Nebulosa</option>
                <option value="galaxia">🌀 Galaxia</option>
                <option value="cumulo_globular">✨ Cúmulo Globular</option>
                <option value="luna">🌕 Luna</option>
                <option value="cometa">☄️ Cometa</option>
                <option value="estrella">⭐ Estrella</option>
                <option value="otro">🔭 Otro</option>
              </select>
            </div>
            <div class="field">
              <label>Constelación</label>
              <input v-model="form.constelacion" placeholder="Ej: Orión" class="inp" />
            </div>
            <div class="field">
              <label>Magnitud</label>
              <input v-model="form.magnitud" type="number" step="0.1" placeholder="Ej: 4.2" class="inp" />
            </div>
            <div class="field">
              <label>AR</label>
              <input v-model="form.ra" placeholder="Ej: 05h 35m" class="inp" />
            </div>
            <div class="field">
              <label>Dec</label>
              <input v-model="form.dec" placeholder="Ej: -05° 27'" class="inp" />
            </div>
            <div class="field">
              <label>Instrumento *</label>
              <input v-model="form.instrumento" placeholder="Ej: Dobsoniano 10&quot;" class="inp" required />
            </div>
            <div class="field">
              <label>Aumento</label>
              <input v-model="form.aumento" placeholder="Ej: 150x" class="inp" />
            </div>
            <div class="field">
              <label>Ubicación *</label>
              <input v-model="form.ubicacion" placeholder="Ej: Volcán Acatenango" class="inp" required />
            </div>
            <div class="field">
              <label>Altitud (m)</label>
              <input v-model="form.altitud_m" type="number" placeholder="Ej: 3976" class="inp" />
            </div>
            <div class="field">
              <label>Fecha y hora *</label>
              <input v-model="form.fecha_observacion" type="datetime-local" class="inp" required />
            </div>
            <div class="field">
              <label>Condiciones</label>
              <select v-model="form.condiciones_cielo" class="inp">
                <option value="excelente">✅ Excelente</option>
                <option value="bueno">🔵 Bueno</option>
                <option value="regular">🟡 Regular</option>
                <option value="malo">🔴 Malo</option>
              </select>
            </div>
          </div>

          <!-- Seeing y Transparencia -->
          <div class="ratings">
            <div class="rating-group">
              <label>Seeing *</label>
              <div class="circles">
                <span v-for="i in 5" :key="i" class="rc" :class="{ on: i <= form.seeing }" @click="form.seeing = i">●</span>
                <span class="rc-val">{{ form.seeing }}/5</span>
              </div>
            </div>
            <div class="rating-group">
              <label>Transparencia</label>
              <div class="circles">
                <span v-for="i in 5" :key="i" class="rc transp" :class="{ on: i <= form.transparencia }" @click="form.transparencia = i">●</span>
                <span class="rc-val">{{ form.transparencia }}/5</span>
              </div>
            </div>
          </div>

          <div class="field" style="margin-top:12px">
            <label>Notas</label>
            <textarea v-model="form.notas" placeholder="¿Qué pudiste distinguir? Detalles, colores, estructuras..." class="inp" rows="3" style="resize:vertical"></textarea>
          </div>

          <div class="form-foot">
            <transition name="fade">
              <span v-if="mensaje" class="msg" :class="mensajeTipo">{{ mensaje }}</span>
            </transition>
            <button type="submit" class="btn" :disabled="cargando || !form.seeing">
              {{ cargando ? 'Guardando...' : 'Registrar observación' }}
            </button>
          </div>
        </form>
      </section>

      <!-- Filtros -->
      <div class="filtros">
        <button v-for="f in filtros" :key="f.val"
          class="fil" :class="{ active: filtroActivo === f.val }"
          @click="filtroActivo = f.val; cargar()">
          {{ f.label }}
        </button>
      </div>

      <!-- Lista -->
      <div v-if="cargando && obs.length === 0" class="estado">Cargando desde MongoDB...</div>
      <div v-else-if="obs.length === 0" class="estado">No hay observaciones registradas.</div>
      <div v-else class="grid-cards">
        <ObservacionCard v-for="o in obs" :key="o._id" :obs="o" @eliminar="eliminar" />
      </div>

    </main>

    <footer class="footer">
      Frontend :3000 · Backend :5000 · MongoDB red interna Docker
    </footer>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import StatusBar from './components/StatusBar.vue'
import ObservacionCard from './components/ObservacionCard.vue'
import api from './services/api.js'

const obs          = ref([])
const stats        = ref({})
const cargando     = ref(false)
const mensaje      = ref('')
const mensajeTipo  = ref('ok')
const filtroActivo = ref('todos')

const form = ref({
  objeto: '', tipo: '', constelacion: '', magnitud: '', ra: '', dec: '',
  instrumento: '', aumento: '', ubicacion: '', altitud_m: '',
  fecha_observacion: '', condiciones_cielo: 'excelente',
  seeing: 0, transparencia: 3, notas: ''
})

const filtros = [
  { label: 'Todos',      val: 'todos' },
  { label: '🪐 Planeta', val: 'planeta' },
  { label: '🌫 Nebulosa',val: 'nebulosa' },
  { label: '🌀 Galaxia', val: 'galaxia' },
  { label: '✨ Cúmulo',  val: 'cumulo_globular' },
  { label: '🌕 Luna',    val: 'luna' },
  { label: '☄️ Cometa',  val: 'cometa' },
  { label: '⭐ Estrella',val: 'estrella' }
]

function flash(txt, tipo = 'ok') {
  mensaje.value = txt
  mensajeTipo.value = tipo
  setTimeout(() => { mensaje.value = '' }, 3000)
}

async function cargar() {
  cargando.value = true
  try {
    const [r1, r2] = await Promise.all([api.getObs(filtroActivo.value), api.getStats()])
    obs.value   = r1.data
    stats.value = r2.data
  } catch { flash('Error al conectar con el backend', 'error') }
  finally { cargando.value = false }
}

async function registrar() {
  if (!form.value.seeing) return flash('Selecciona el seeing', 'error')
  cargando.value = true
  try {
    await api.registrar({ ...form.value })
    form.value = { objeto:'', tipo:'', constelacion:'', magnitud:'', ra:'', dec:'', instrumento:'', aumento:'', ubicacion:'', altitud_m:'', fecha_observacion:'', condiciones_cielo:'excelente', seeing:0, transparencia:3, notas:'' }
    flash('Observación guardada en MongoDB')
    await cargar()
  } catch { flash('Error al guardar', 'error') }
  finally { cargando.value = false }
}

async function eliminar(id) {
  try {
    await api.eliminar(id)
    flash('Observación eliminada')
    await cargar()
  } catch { flash('Error al eliminar', 'error') }
}

onMounted(cargar)
</script>

<style scoped>
#root { min-height: 100vh; display: flex; flex-direction: column; }

/* Header */
.header { background: var(--bg2); border-bottom: 1px solid var(--border); padding: 20px 24px; }
.inner  { max-width: 1000px; margin: 0 auto; display: flex; justify-content: space-between; align-items: center; gap: 20px; flex-wrap: wrap; }
.h-title { font-size: 20px; font-weight: 700; color: var(--accent); }
.h-sub   { font-size: 11px; color: var(--text2); margin-top: 2px; }
.counters { display: flex; gap: 24px; }
.counter  { text-align: center; }
.c-num    { display: block; font-size: 24px; font-weight: 700; color: var(--accent); }
.c-label  { font-size: 10px; color: var(--text2); text-transform: uppercase; letter-spacing: 0.5px; }

/* Main */
.main { flex: 1; max-width: 1000px; width: 100%; margin: 0 auto; padding: 24px; }

/* Section */
.section { background: var(--bg2); border: 1px solid var(--border); border-radius: 10px; padding: 20px; margin-bottom: 20px; }
.section-title { font-size: 14px; font-weight: 600; color: var(--accent); margin-bottom: 16px; padding-bottom: 10px; border-bottom: 1px solid var(--border); }

/* Form */
.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(180px, 1fr)); gap: 12px; margin-bottom: 14px; }
.field { display: flex; flex-direction: column; gap: 4px; }
.field label { font-size: 11px; color: var(--text2); text-transform: uppercase; letter-spacing: 0.5px; }
.inp { background: var(--bg); border: 1px solid var(--border); border-radius: 7px; padding: 8px 11px; color: var(--text); font-size: 13px; width: 100%; transition: border-color .2s; }
.inp:focus { border-color: var(--accent); }
select.inp option { background: var(--bg2); }

.ratings { display: flex; gap: 28px; margin-bottom: 4px; flex-wrap: wrap; }
.rating-group { display: flex; flex-direction: column; gap: 6px; }
.rating-group label { font-size: 11px; color: var(--text2); text-transform: uppercase; letter-spacing: 0.5px; }
.circles { display: flex; align-items: center; gap: 5px; }
.rc { font-size: 18px; cursor: pointer; color: var(--border); transition: color .15s; }
.rc.on { color: var(--accent); }
.rc.transp.on { color: var(--green); }
.rc-val { font-size: 11px; color: var(--text2); margin-left: 4px; }

.form-foot { display: flex; justify-content: space-between; align-items: center; margin-top: 14px; gap: 12px; }
.msg { font-size: 12px; padding: 7px 12px; border-radius: 6px; background: #eaf3ec; color: var(--green); border: 1px solid #c8e0cc; }
.msg.error { background: #faeaea; color: var(--red); border-color: #e8c8c8; }
.btn { background: var(--accent); color: #fff; font-weight: 500; padding: 9px 20px; border-radius: 7px; font-size: 13px; transition: opacity .2s; }
.btn:hover:not(:disabled) { opacity: .85; }
.btn:disabled { opacity: .4; cursor: not-allowed; }

/* Filtros */
.filtros { display: flex; gap: 6px; margin-bottom: 16px; flex-wrap: wrap; }
.fil { background: var(--bg2); border: 1px solid var(--border); color: var(--text2); padding: 6px 13px; border-radius: 20px; font-size: 12px; transition: all .2s; }
.fil:hover { border-color: var(--accent); color: var(--text); }
.fil.active { background: var(--accent); border-color: var(--accent); color: #fff; }

/* Grid de tarjetas */
.grid-cards { display: grid; grid-template-columns: repeat(auto-fill, minmax(290px, 1fr)); gap: 14px; }
.estado { text-align: center; padding: 50px; color: var(--text2); }

/* Footer */
.footer { border-top: 1px solid var(--border); padding: 12px 24px; text-align: center; font-size: 11px; color: var(--text2); background: var(--bg2); }

.fade-enter-active, .fade-leave-active { transition: opacity .3s; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
</style>
