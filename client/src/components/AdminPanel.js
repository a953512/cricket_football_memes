import React, { useEffect, useState } from 'react';

function AdminPanel({ token }) {
  const [pendingMemes, setPendingMemes] = useState([]);

  useEffect(() => {
    fetch('http://localhost:5000/api/memes/pending', {
      headers: { Authorization: 'Bearer ${token}' },
    })
      .then((res) => res.json())
      .then((data) => setPendingMemes(data));
  }, [token]);

  const approveMeme = (id) => {
    fetch('http://localhost:5000/api/memes/${id}/approve', {
      method: 'PUT',
      headers: { Authorization: 'Bearer ${token}' },
    })
      .then((res) => res.json())
      .then((data) => {
        alert(data.message);
        setPendingMemes(pendingMemes.filter((meme) => meme.id !== id));
      });
  };

  return (
    <div>
      <h2>Pending Memes</h2>
      {pendingMemes.map((meme) => (
        <div key={meme.id}>
          <h3>{meme.title}</h3>
          <img src={'http://localhost:5000${meme.imageUrl}'} alt={meme.title} style={{ maxWidth: '300px' }} />
          <button onClick={() => approveMeme(meme.id)}>Approve</button>
        </div>
      ))}
    </div>
  );
}

export default AdminPanel;