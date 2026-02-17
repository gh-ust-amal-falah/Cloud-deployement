import { useEffect, useState } from 'react'
import api from '../api'
import { getUsername, getUserRole } from '../auth'
import type { DeploymentItem } from '../api'

export default function TimelineView() {
  const [items, setItems] = useState<DeploymentItem[]>([])
  const [loading, setLoading] = useState(false)
  const currentUsername = getUsername()
  const userRole = getUserRole()

  useEffect(() => {
    setLoading(true)
    api.fetchHistory()
      .then(data => {
        // Filter to show only current user's deployments unless admin
        const filtered = userRole === 'admin' ? data : data.filter(d => d.requested_by === currentUsername)
        setItems(filtered)
      })
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [currentUsername, userRole])

  const getStatusIcon = (status: string) => {
    switch(status) {
      case 'approved': return '✓'
      case 'rejected': return '✕'
      case 'pending': return '⏳'
      default: return '○'
    }
  }

  if (loading) {
    return <div className="panel"><div style={{textAlign:'center', padding:'20px', color:'var(--muted)'}}>Loading history...</div></div>
  }

  return (
    <div className="panel">
      <h2>📋 Deployment History</h2>
      {items.length === 0 ? (
        <div className="empty-state"><p>No deployments yet</p></div>
      ) : (
        <ul className="timeline">
          {items.map(i => (
            <li key={i.id} className={`timeline-item ${i.status}`}>
              <div className="time">
                <span style={{fontSize:'12px'}}>{i.requested_at ? new Date(i.requested_at).toLocaleDateString() : 'N/A'}</span>
              </div>
              <div className="body">
                <div style={{display:'flex', alignItems:'center', gap:'8px'}}>
                  <span style={{fontSize:'16px'}}>{getStatusIcon(i.status)}</span>
                  <strong>{i.service}</strong> 
                  <span style={{background:'#f3f4f6', padding:'2px 6px', borderRadius:'4px', fontSize:'12px'}}>{i.version}</span>
                  <em>{i.environment}</em>
                </div>
                <div className="sub">
                  <strong className={`status-${i.status}`} style={{textTransform:'capitalize'}}>
                    {i.status}
                  </strong>
                  {i.reviewed_by && i.status !== 'pending' && (
                    <span style={{marginLeft:'8px', color:'var(--muted)'}}>
                      by <strong style={{color:'#1f2937'}}>{i.reviewed_by}</strong>
                    </span>
                  )}
                  {i.description && (
                    <div style={{marginTop:'6px', fontSize:'12px', color:'var(--muted)'}}>{i.description}</div>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
