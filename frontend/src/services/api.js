import axios from 'axios'
const api = axios.create({ baseURL: '/api', timeout: 8000, headers: { 'Content-Type': 'application/json' } })
export default {
  health()        { return api.get('/health') },
  getObs(tipo)    { return api.get('/observaciones', { params: tipo && tipo !== 'todos' ? { tipo } : {} }) },
  getStats()      { return api.get('/observaciones/stats') },
  registrar(data) { return api.post('/observaciones', data) },
  eliminar(id)    { return api.delete(`/observaciones/${id}`) }
}
