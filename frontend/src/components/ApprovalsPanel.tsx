import { useEffect, useState } from 'react'
import api from '../api'
import { getUsername, getUserRole } from '../auth'
import type { DeploymentItem } from '../api'

export default function ApprovalsPanel() {
  const [items, setItems] = useState<DeploymentItem[]>([])
  const [loading, setLoading] = useState(false)
  const currentUsername = getUsername()
  const userRole = getUserRole()

  async function load() {
    setLoading(true)
    try {
      const data = await api.fetchAll()
      setItems(data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  async function handle(id: string, approve: boolean) {
    try {
      await api.approveDeployment(id, approve, currentUsername || 'admin')
      load()
    } catch (err: any) {
      alert('Error: ' + (err.message || err))
    }
  }

  const pending = items.filter(i => i.status === 'pending')
  const decided = items.filter(i => i.status !== 'pending')

  const renderItem = (i: DeploymentItem, editable = false) => (
    <li key={i.id} className="item">
      <div className="meta">
        <strong>{i.service}</strong> <span>{i.version}</span>
        <div className="sub">{i.environment} — {i.description || 'No description'}</div>
        {editable && (
          <div className="sub" style={{marginTop: 6}}>
            Current: <strong className={`status-${i.status}`}>{i.status}</strong> 
            {i.reviewed_by && <span style={{marginLeft: 8}}>by <strong>{i.reviewed_by}</strong></span>}
          </div>
        )}
      </div>
      <div className="actions">
        <button onClick={() => handle(i.id, true)} style={{background:'var(--approved)'}}>✓ Approve</button>
        <button onClick={() => handle(i.id, false)} style={{background:'var(--rejected)'}}>✕ Reject</button>
      </div>
    </li>
  )

  if (loading) {
    return <div className="panel"><div style={{textAlign:'center', padding:'20px', color:'var(--muted)'}}>Loading reviews...</div></div>
  }

  if (userRole !== 'admin') {
    return (
      <div className="panel empty-state">
        <p>⛔ Only admins can manage approvals</p>
      </div>
    )
  }

  return (
    <div>
      {pending.length > 0 && (
        <div className="panel">
          <h2> Pending Reviews ({pending.length})</h2>
          <ul className="list">
            {pending.map(i => renderItem(i))}
          </ul>
        </div>
      )}

      {decided.length > 0 && (
        <div className="panel">
          <h2> Edit Decisions ({decided.length})</h2>
          <p style={{color:'var(--muted)', fontSize:'13px', marginBottom:'16px'}}>Change previous approvals/rejections</p>
          <ul className="list">
            {decided.map(i => renderItem(i, true))}
          </ul>
        </div>
      )}

      {items.length === 0 && (
        <div className="panel empty-state">
          <p> No deployments found</p>
        </div>
      )}
    </div>
  )
}
