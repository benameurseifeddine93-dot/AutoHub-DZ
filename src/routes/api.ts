import { Hono } from 'hono'

const api = new Hono()

// ========================
// PROXY: Yalidine API
// ========================
api.post('/yalidine/create', async (c) => {
  try {
    const body = await c.req.json()
    const { apiId, apiToken, payload } = body
    const response = await fetch('https://api.yalidine.com/v1/parcels/', {
      method: 'POST',
      headers: { 'X-API-ID': apiId, 'X-API-TOKEN': apiToken, 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })
    const data = await response.json()
    return c.json({ ok: response.ok, status: response.status, data })
  } catch (e: any) {
    return c.json({ ok: false, error: e.message }, 500)
  }
})

api.get('/yalidine/wilayas', async (c) => {
  try {
    const apiId = c.req.header('X-API-ID') || ''
    const apiToken = c.req.header('X-API-TOKEN') || ''
    const response = await fetch('https://api.yalidine.com/v1/wilayas/', {
      headers: { 'X-API-ID': apiId, 'X-API-TOKEN': apiToken }
    })
    const data = await response.json()
    return c.json({ ok: response.ok, data })
  } catch (e: any) {
    return c.json({ ok: false, error: e.message }, 500)
  }
})

api.get('/yalidine/centers/:wilayaId', async (c) => {
  try {
    const apiId = c.req.header('X-API-ID') || ''
    const apiToken = c.req.header('X-API-TOKEN') || ''
    const wilayaId = c.req.param('wilayaId')
    const response = await fetch(`https://api.yalidine.com/v1/centers/?wilaya_id=${wilayaId}`, {
      headers: { 'X-API-ID': apiId, 'X-API-TOKEN': apiToken }
    })
    const data = await response.json()
    return c.json({ ok: response.ok, data })
  } catch (e: any) {
    return c.json({ ok: false, error: e.message }, 500)
  }
})

// ========================
// PROXY: ZR Express API
// ========================
api.post('/zr/create', async (c) => {
  try {
    const body = await c.req.json()
    const { apiKey, tenant, payload } = body
    const response = await fetch('https://api.zrexpress.app/api/v1/parcels', {
      method: 'POST',
      headers: { 'X-Api-Key': apiKey, 'X-Tenant': tenant, 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })
    const data = await response.json()
    return c.json({ ok: response.ok, status: response.status, data })
  } catch (e: any) {
    return c.json({ ok: false, error: e.message }, 500)
  }
})

api.post('/zr/tracking/:trackingNum', async (c) => {
  try {
    const body = await c.req.json()
    const { apiKey, tenant } = body
    const trackingNum = c.req.param('trackingNum')
    const response = await fetch(`https://api.zrexpress.app/api/v1/parcels/${trackingNum}`, {
      headers: { 'X-Api-Key': apiKey, 'X-Tenant': tenant }
    })
    const data = await response.json()
    return c.json({ ok: response.ok, status: response.status, data })
  } catch (e: any) {
    return c.json({ ok: false, error: e.message }, 500)
  }
})

api.post('/zr/territories/search', async (c) => {
  try {
    const body = await c.req.json()
    const { apiKey, tenant, keyword } = body
    const response = await fetch('https://api.zrexpress.app/api/v1/territories/search', {
      method: 'POST',
      headers: { 'X-Api-Key': apiKey, 'X-Tenant': tenant, 'Content-Type': 'application/json' },
      body: JSON.stringify({ keyword, pageNumber: 1, pageSize: 50 })
    })
    const data = await response.json()
    return c.json({ ok: response.ok, data })
  } catch (e: any) {
    return c.json({ ok: false, error: e.message }, 500)
  }
})

api.post('/zr/hubs/search', async (c) => {
  try {
    const body = await c.req.json()
    const { apiKey, tenant } = body
    const response = await fetch('https://api.zrexpress.app/api/v1/hubs/search', {
      method: 'POST',
      headers: { 'X-Api-Key': apiKey, 'X-Tenant': tenant, 'Content-Type': 'application/json' },
      body: JSON.stringify({ pageNumber: 1, pageSize: 200 })
    })
    const data = await response.json()
    return c.json({ ok: response.ok, data })
  } catch (e: any) {
    return c.json({ ok: false, error: e.message }, 500)
  }
})

// ========================
// PROXY: PDEX API
// ========================
api.post('/pdex/create', async (c) => {
  try {
    const body = await c.req.json()
    const { token, params } = body
    const queryString = Object.entries(params).map(([k, v]) => `${k}=${encodeURIComponent(String(v))}`).join('&')
    const response = await fetch(`https://pdex.ecotrack.dz/api/v1/create/order?${queryString}`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${token}`, 'Accept': 'application/json' }
    })
    const data = await response.json()
    return c.json({ ok: response.ok, status: response.status, data })
  } catch (e: any) {
    return c.json({ ok: false, error: e.message }, 500)
  }
})

// ========================
// WEBHOOK receiver
// ========================
api.post('/webhook', async (c) => {
  try {
    const data = await c.req.json()
    // Store webhook data - in production would update DB
    console.log('Webhook received:', JSON.stringify(data))
    return c.json({ ok: true, received: true })
  } catch (e: any) {
    return c.json({ ok: false, error: e.message }, 400)
  }
})

export default api
