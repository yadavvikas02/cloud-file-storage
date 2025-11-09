import React, { useState } from 'react';
import { uploadFile } from '../utils/api';

export default function Upload({ token, onUploaded }) {
  const [file, setFile] = useState(null);
  const [status, setStatus] = useState('');
  async function handleUpload(e) {
    e.preventDefault();
    if (!file) return;
    setStatus('Uploading...');
    const res = await uploadFile(token, file);
    setStatus(res.message || 'done');
    onUploaded && onUploaded();
  }
  return (
    <form onSubmit={handleUpload}>
      <input type="file" onChange={e => setFile(e.target.files[0])} />
      <button type="submit">Upload</button>
      <div>{status}</div>
    </form>
  );
}
