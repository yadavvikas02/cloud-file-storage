import React, { useEffect, useState } from 'react';
import { listFiles, getDownloadUrl, shareFile } from '../utils/api';

export default function FileList({ token }) {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => { fetchFiles(); }, []);
  async function fetchFiles() {
    setLoading(true);
    const r = await listFiles(token);
    setFiles(r.files || []);
    setLoading(false);
  }
  async function download(fileId) {
    const r = await getDownloadUrl(token, fileId);
    if (r.url) window.open(r.url, '_blank');
    else alert(JSON.stringify(r));
  }
  async function share(fileId) {
    const target = prompt('Share with username (userId):');
    if (!target) return;
    const r = await shareFile(token, fileId, target);
    alert(r.message || JSON.stringify(r));
  }
  if (loading) return <div>Loading...</div>;
  return (
    <div>
      <h3>Your Files</h3>
      <ul>
        {files.map(f => (
          <li key={f.fileId}>
            {f.filename} ({Math.round(f.size/1024)} KB)
            <button onClick={() => download(f.fileId)}>Download</button>
            <button onClick={() => share(f.fileId)}>Share</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
