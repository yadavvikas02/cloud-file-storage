import React, { useState } from 'react';
import Upload from './components/Upload';
import FileList from './components/FileList';
import LoginForm from './components/LoginForm';

function App() {
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const onLogin = (t) => { setToken(t); localStorage.setItem('token', t); };
  const onLogout = () => { setToken(''); localStorage.removeItem('token'); window.location.reload(); };
  return (
    <div>
      <h2>Cloud File Storage - Demo</h2>
      {!token ? <LoginForm onLogin={onLogin} /> : (
        <>
          <button onClick={onLogout}>Logout</button>
          <Upload token={token} onUploaded={()=>window.location.reload()} />
          <FileList token={token} />
        </>
      )}
    </div>
  );
}
export default App;
