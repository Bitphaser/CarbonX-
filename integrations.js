import Stripe from 'stripe'

async function safeJsonFetch(url, options = {}) {
  const response = await fetch(url, options)
  const text = await response.text()
  let data
  try {
    data = text ? JSON.parse(text) : {}
  } catch {
    data = { raw: text }
  }
  if (!response.ok) {
    throw new Error(data?.error || `Provider request failed: ${response.status}`)
  }
  return data
}

export async function fetchRegistryStatus(project) {
  if (!process.env.REGISTRY_API_URL || !process.env.REGISTRY_API_KEY || process.env.REGISTRY_API_KEY === 'replace-me') {
    return {
      provider: 'registry-fallback',
      project: project.name,
      status: project.verification?.toLowerCase() === 'live' ? 'verified' : 'monitoring',
      registry: project.registry,
      lastCheckedAt: new Date().toISOString(),
    }
  }

  try {
    const result = await safeJsonFetch(`${process.env.REGISTRY_API_URL.replace(/\/$/, '')}/projects/${encodeURIComponent(project.externalId || project.id)}`, {
      headers: {
        Authorization: `Bearer ${process.env.REGISTRY_API_KEY}`,
        'Content-Type': 'application/json',
      },
    })
    return { provider: 'registry-api', ...result, lastCheckedAt: new Date().toISOString() }
  } catch (error) {
    return {
      provider: 'registry-degraded',
      project: project.name,
      status: 'unavailable',
      error: error.message,
      lastCheckedAt: new Date().toISOString(),
    }
  }
}

export async function fetchIoTMetrics(project) {
  if (!process.env.IOT_API_URL || !process.env.IOT_API_KEY || process.env.IOT_API_KEY === 'replace-me') {
    return {
      provider: 'iot-fallback',
      project: project.name,
      sensorCount: project.sensors,
      streamHealthy: project.verification?.toLowerCase() === 'live',
      lastPacketAt: new Date().toISOString(),
      metrics: {
        telemetryCoverage: project.sensors ? 98.4 : 64.1,
        anomalyRate: project.sensors ? 0.02 : 0.11,
      },
    }
  }

  try {
    const result = await safeJsonFetch(`${process.env.IOT_API_URL.replace(/\/$/, '')}/projects/${encodeURIComponent(project.externalId || project.id)}/metrics`, {
      headers: {
        Authorization: `Bearer ${process.env.IOT_API_KEY}`,
        'Content-Type': 'application/json',
      },
    })
    return { provider: 'iot-api', ...result, lastPacketAt: result.lastPacketAt || new Date().toISOString() }
  } catch (error) {
    return {
      provider: 'iot-degraded',
      project: project.name,
      sensorCount: project.sensors,
      streamHealthy: false,
      error: error.message,
      lastPacketAt: new Date().toISOString(),
    }
  }
}

export async function createPaymentIntent({ amount, currency = 'usd', metadata = {} }) {
  const paymentsProvider = process.env.PAYMENTS_PROVIDER || 'stripe'

  if (paymentsProvider === 'stripe' && process.env.STRIPE_SECRET_KEY && process.env.STRIPE_SECRET_KEY !== 'sk_test_replace_me') {
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY)
    const intent = await stripe.paymentIntents.create({
      amount: Math.round(Number(amount) * 100),
      currency,
      automatic_payment_methods: { enabled: true },
      metadata,
    })
    return {
      provider: 'stripe',
      id: intent.id,
      amount,
      currency,
      clientSecret: intent.client_secret,
      status: intent.status,
    }
  }

  return {
    provider: 'stripe-fallback',
    amount,
    currency,
    clientSecret: `demo_secret_${amount}_${currency}`,
    status: 'requires_confirmation',
  }
}
