import { useState } from 'react'
import api from '../api'

type Props = { userRole: string | null }

export default function DeploymentForm({ userRole }: Props) {
  const [service, setService] = useState('')
  const [version, setVersion] = useState('')
  const [environment, setEnvironment] = useState('staging')
  const [description, setDescription] = useState('')
  const [loading, setLoading] = useState(false)

  if (userRole === 'admin') {
    return (
      <div className="panel" style={{textAlign:'center', padding:'40px 20px'}}>
        <p style={{color:'var(--muted)', fontSize:'14px', margin:0}}>Admins manage approvals only</p>
      </div>
    )
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    try {
      await api.submitDeployment({ service, version, environment, description })
      alert('✓ Deployment request submitted successfully')
      setService('')
      setVersion('')
      setDescription('')
    } catch (err: any) {
      alert('Error: ' + (err.message || err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <form className="panel" onSubmit={handleSubmit}>
      <h2>📦 Submit Deployment</h2>
      
      <label>Service Name *</label>
      <input 
        value={service} 
        onChange={e => setService(e.target.value)} 
        placeholder="e.g., api-gateway, web-ui"
        required 
      />

      <label>Version / Tag *</label>
      <input 
        value={version} 
        onChange={e => setVersion(e.target.value)} 
        placeholder="e.g., v1.2.3, main-abc1234"
        required 
      />

      <label>Target Environment *</label>
      <select value={environment} onChange={e => setEnvironment(e.target.value)}>
        <option value="staging">Staging</option>
        <option value="production">Production</option>
      </select>

      <label>Description (optional)</label>
      <textarea 
        value={description} 
        onChange={e => setDescription(e.target.value)}
        placeholder="What's being deployed and why?" 
      />

      <button type="submit" disabled={loading}>
        {loading ? '⏳ Submitting...' : '→ Submit Request'}
      </button>
    </form>
  )
}
