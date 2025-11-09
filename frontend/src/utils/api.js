const API_BASE = process.env.REACT_APP_API_BASE || 'http://localhost:4000/api';

export async function register(username, password) {
  const res = await fetch(`${API_BASE}/auth/register`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password })
  });
  return res.json();
}

export async function login(username, password) {
  const res = await fetch(`${API_BASE}/auth/login`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password })
  });
  return res.json();
}

export async function uploadFile(token, file) {
  const form = new FormData();
  form.append('file', file);
  const res = await fetch(`${API_BASE}/files/upload`, {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${token}` },
    body: form
  });
  return res.json();
}

export async function listFiles(token) {
  const res = await fetch(`${API_BASE}/files/my`, {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  return res.json();
}

export async function getDownloadUrl(token, fileId) {
  const res = await fetch(`${API_BASE}/files/download/${fileId}`, {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  return res.json();
}

export async function shareFile(token, fileId, targetUser) {
  const res = await fetch(`${API_BASE}/files/share`, {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ fileId, targetUser })
  });
  return res.json();
}
