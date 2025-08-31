import React, { useState, useEffect } from 'react';
import Login from './components/Login';
import Register from './components/Register';
import MemeUploader from './components/MemeUploader';
import MemeGenerator from './components/MemeGenerator';
import MemeFeed from './components/MemeFeed';

function App() {
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [username, setUsername] = useState(localStorage.getItem('username') || '');
  const [refreshFeed, setRefreshFeed] = useState(0); // Trigger feed refresh

  useEffect(() => {
    const storedToken = localStorage.getItem('token');
    const storedUsername = localStorage.getItem('username');
    if (storedToken && storedUsername) {
      setToken(storedToken);
      setUsername(storedUsername);
    }
  }, []);

  const handleSetToken = (newToken, newUsername) => {
    setToken(newToken);
    setUsername(newUsername);
    localStorage.setItem('token', newToken);
    localStorage.setItem('username', newUsername);
  };

  const logout = () => {
    setToken('');
    setUsername('');
    localStorage.removeItem('token');
    localStorage.removeItem('username');
    console.log('Logged out');
  };

  const triggerRefresh = () => setRefreshFeed((prev) => prev + 1);

  return (
    <div style={{ padding: '20px', fontFamily: 'Arial' }}>
      <h1>Cricket & Football Memes</h1>
      {!token ? (
        <>
          <Login setToken={handleSetToken} />
          <Register />
        </>
      ) : (
        <>
          <p>Welcome, {username}!</p>
          <button onClick={logout} style={{ marginBottom: '20px' }}>Logout</button>
          <MemeUploader token={token} onUpload={triggerRefresh} />
          <MemeGenerator token={token} onUpload={triggerRefresh} />
          <MemeFeed token={token} refresh={refreshFeed} />
        </>
      )}
    </div>
  );
}

export default App;