import { loadToken } from './storage.js'
const BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8080'

async function json(res) {
  const text = await res.text()
  const data = text ? JSON.parse(text) : {}
  if (!res.ok) throw new Error(data?.message ?? `HTTP ${res.status}`)
  return data
}

export async function register(login, publicKeyHex) {
  return json(await fetch(`${BASE_URL}/auth/register`, {
    method:  'POST',
    headers: { 'Content-Type': 'application/json' },
    body:    JSON.stringify({ login, publicKey: publicKeyHex }),
  }))
}

export async function getChallenge(login) {
  return json(await fetch(`${BASE_URL}/auth/challenge`, {
    method:  'POST',
    headers: { 'Content-Type': 'application/json' },
    body:    JSON.stringify({ login }),
  }))
}

export async function verifyLogin(login, signature) {
  return json(await fetch(`${BASE_URL}/auth/login`, {
    method:  'POST',
    headers: { 'Content-Type': 'application/json' },
    body:    JSON.stringify({ login, signature }),
  }))
}

function authHeaders() {
    const token = loadToken()
    return {
        'Content-Type': 'application/json',
        ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
    }
}

export async function createConvoy(data) {
    return json(await fetch(`${BASE_URL}/convoy/create`, {
        method:  'POST',
        headers: authHeaders(),
        body:    JSON.stringify(data),
    }))
}
async function handleCreate() {
  if (!form.name || !form.from || !form.to || !form.startsAt || !form.endsAt) {
    console.warn('не все поля заполнены', form)  // ← временно для отладки
    return
  }

  const startsAt = new Date(form.startsAt)
  const endsAt   = new Date(form.endsAt)

  // доп. проверка что даты валидны
  if (isNaN(startsAt) || isNaN(endsAt)) {
    console.warn('невалидная дата', form.startsAt, form.endsAt)
    return
  }

  setBusy(true)
  try {
    await createConvoy({
      name:     form.name,
      from:     form.from,
      to:       form.to,
      startsAt: startsAt.toISOString(),
      endsAt:   endsAt.toISOString(),
      members:  form.members ? form.members.split(',').map(s => s.trim()).filter(Boolean) : [],
    })
    setShowForm(false)
    setForm({ name: '', from: '', to: '', startsAt: '', endsAt: '', members: '' })
  } catch (e) {
    console.error(e)
  } finally {
    setBusy(false)
  }
}

export async function getMyConvoys() {
    return json(await fetch(`${BASE_URL}/convoy/my`, {
        method:  'GET',
        headers: authHeaders(),
    }))
}
export async function finishConvoy(id) {
    return json(await fetch(`${BASE_URL}/convoy/finish`, {
        method:  'POST',
        headers: authHeaders(),
        body:    JSON.stringify({ id }),
    }))
}