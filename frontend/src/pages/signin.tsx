import React, { useState } from 'react'
import { signIn } from '../auth'

type Props = { onSuccess: () => void }

export default function Signin({ onSuccess }: Props) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  async function handle(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    try {
      await signIn(username, password)
      onSuccess()
    } catch (err: any) {
      alert('Login error: ' + (err.message || err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{maxWidth:480,margin:'40px auto'}}>
      <form className="panel" onSubmit={handle}>
        <h2>Sign in</h2>
        <label>Username</label>
        <input value={username} onChange={e => setUsername(e.target.value)} required />

        <label>Password</label>
        <input type="password" value={password} onChange={e => setPassword(e.target.value)} required />

        <div style={{marginTop:12}}>
          <button type="submit" disabled={loading}>{loading ? 'Signing in...' : 'Sign in'}</button>
        </div>
      </form>
    </div>
  )
}
