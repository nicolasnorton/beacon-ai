export interface BeaconContactPayload {
  name: string
  email: string
  company: string
  message: string
  source: 'beacon_site'
  honeypot?: string
}

export interface BeaconContactResponse {
  ok: boolean
  mode: 'mock' | 'live'
  ghl_contact_id?: string
  ignored?: boolean
  error?: string
}

export const EXAMPLE_BEACON_FIXTURE: Omit<BeaconContactPayload, 'source' | 'honeypot'> = {
  name: 'Sam Cole (example data)',
  email: 'sam.cole@example.com',
  company: 'Example SMB (example data)',
  message: 'Interested in an AI receptionist demo (example data)',
}

export function isMockModeEnabled(): boolean {
  const url = (import.meta.env.VITE_SUPABASE_URL ?? '').trim()
  const key = (import.meta.env.VITE_SUPABASE_ANON_KEY ?? '').trim()
  const forceMock = (import.meta.env.VITE_DEMO_MOCK_MODE ?? '').trim().toLowerCase() === 'true'
  return forceMock || !url || !key
}

export async function submitBeaconContact(
  payload: BeaconContactPayload
): Promise<BeaconContactResponse> {
  if (isMockModeEnabled()) {
    await new Promise((r) => setTimeout(r, 350))
    if (payload.honeypot && payload.honeypot.trim().length > 0) {
      return { ok: true, mode: 'mock', ignored: true }
    }
    return {
      ok: true,
      mode: 'mock',
      ghl_contact_id: 'demo_cnt_beacon_01 (example data)',
    }
  }

  const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL ?? '').trim().replace(/\/+$/, '')
  const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY ?? '').trim()

  try {
    const res = await fetch(`${supabaseUrl}/functions/v1/beacon-contact`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: supabaseAnonKey,
        Authorization: `Bearer ${supabaseAnonKey}`,
      },
      body: JSON.stringify(payload),
    })

    if (!res.ok) {
      return { ok: false, mode: 'live', error: 'Unable to submit request right now.' }
    }

    const data = (await res.json()) as Partial<BeaconContactResponse>
    return {
      ok: Boolean(data.ok),
      mode: 'live',
      ghl_contact_id: data.ghl_contact_id,
      ignored: data.ignored,
      error: data.error,
    }
  } catch {
    return { ok: false, mode: 'live', error: 'Network error submitting request.' }
  }
}
