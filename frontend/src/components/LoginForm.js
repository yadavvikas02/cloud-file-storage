import React, { useState } from 'react';
import { login, register } from '../utils/api';

export default function LoginForm({ onLogin }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  async function doLogin() {
    const r = await login(username, password);
    if (r.token) onLogin(r.token);
    else alert(JSON.stringify(r));
  }
  async function doRegister() {
    const r = await register(username, password);
    alert(JSON.stringify(r));
  }
  return (
    <div>
      <input placeholder="username" value={username} onChange={e=>setUsername(e.target.value)} />
      <input placeholder="password" type="password" value={password} onChange={e=>setPassword(e.target.value)} />
      <button onClick={doLogin}>Login</button>
      <button onClick={doRegister}>Register</button>
    </div>
  );
}
