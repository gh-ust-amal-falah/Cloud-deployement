export type DeploymentRequest = {
  service: string
  version: string
  environment: string
  description?: string
}

export type DeploymentItem = {
  id: string
  service: string
  version: string
  environment: string
  description?: string
  status: 'pending' | 'approved' | 'rejected'
  requested_by?: string
  reviewed_by?: string
  reviewed_at?: string
  requested_at?: string
}

const BASE = import.meta.env.VITE_API_BASE || 'http://localhost:8080'

async function request<T>(path: string, opts?: RequestInit) {
  const token = localStorage.getItem('token')
  const headers: Record<string,string> = { 'Content-Type': 'application/json' }
  if (token) headers['Authorization'] = `Bearer ${token}`

  const res = await fetch(`${BASE}${path}`, {
    headers,
    ...opts,
  })
  if (!res.ok) throw new Error(await res.text())
  return (await res.json()) as T
}

export function submitDeployment(body: DeploymentRequest) {
  const payload = {
    serviceName: body.service,
    version: body.version,
    environment: body.environment,
    description: body.description || ''
  }

  return request<any>('/deployments', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

function normalize(d: any): DeploymentItem {
  return {
    id: d.id || d._id || '',
    service: d.serviceName || d.service || '',
    version: d.version || '',
    environment: d.environment || '',
    description: d.description || '',
    status: (d.status || '').toLowerCase() === 'pending' ? 'pending' : ((d.status || '').toLowerCase() === 'approved' ? 'approved' : 'rejected'),
    requested_by: d.requestedBy || d.requested_by,
    reviewed_by: d.reviewedBy || d.reviewed_by,
    requested_at: d.createdAt || d.requested_at,
    reviewed_at: d.updatedAt || d.reviewed_at,
  }
}

export async function fetchPending() {
  const all = await request<any[]>('/deployments')
  return all.map(normalize).filter(i => i.status === 'pending')
}

export async function fetchAll() {
  const all = await request<any[]>('/deployments')
  return all.map(normalize)
}

export function approveDeployment(id: string, approve: boolean, reviewer: string = 'admin') {
  const payload = { decision: approve ? 'APPROVED' : 'REJECTED', approvedBy: reviewer, comment: '' }
  return request<any>(`/deployments/${id}/decision`, {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function fetchHistory() {
  return request<any[]>('/deployments').then(list => list.map(normalize))
}

export default { submitDeployment, fetchPending, approveDeployment, fetchHistory, fetchAll }
