<template>
  <div class="bar">
    <span class="title">🔭 Bitácora Astronómica</span>
    <div class="status">
      <span :class="['dot', st.backend]"></span>
      <span class="label">Flask</span>
      <span :class="['dot', st.mongo]" style="margin-left:12px"></span>
      <span class="label">MongoDB</span>
    </div>
  </div>
</template>

<script setup>
import { reactive, onMounted } from 'vue'
import api from '../services/api.js'

const st = reactive({ backend: 'loading', mongo: 'loading' })

async function check() {
  try {
    const { data } = await api.health()
    st.backend = data.status === 'ok' ? 'ok' : 'err'
    st.mongo   = data.mongodb === 'conectado' ? 'ok' : 'err'
  } catch {
    st.backend = 'err'
    st.mongo   = 'err'
  }
}

onMounted(() => { check(); setInterval(check, 15000) })
</script>

<style scoped>
.bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 24px;
  background: var(--bg2);
  border-bottom: 1px solid var(--border);
}
.title {
  font-size: 13px;
  font-weight: 600;
  color: var(--accent);
  letter-spacing: 0.3px;
}
.status {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: var(--text2);
}
.dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #ccc;
  display: inline-block;
}
.dot.ok      { background: var(--green); }
.dot.err     { background: var(--red); }
.dot.loading { background: #ccc; }
</style>
