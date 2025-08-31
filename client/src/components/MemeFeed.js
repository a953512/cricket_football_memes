import React, { useEffect, useState } from 'react';

function MemeFeed({ token }) {
  const [memes, setMemes] = useState([]);
  const [refresh, setRefresh] = useState(0); // Trigger refresh

  useEffect(() => {
    console.log('Fetching memes with token:', token);
    fetch('http://localhost:5000/api/memes', {
      headers: { Authorization: 'Bearer ${token}' },
    })
      .then((res) => {
        console.log('Fetch status:', res.status);
        if (!res.ok) throw new Error('HTTP error ${res.status}');
        return res.json();
      })
      .then((data) => {
        console.log('Fetched memes:', data);
        setMemes(Array.isArray(data) ? data : []);
      })
      .catch((err) => console.error('Fetch error:', err));
  }, [token, refresh]); // Refresh on token change or upload

  const shareToX = (meme) => {
    const url = 'http://localhost:5000${meme.imageUrl}';
    const text = 'Check out this ${meme.category} meme: ${meme.title}';
    window.open('https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}', '_blank');
  };

  const deleteMeme = (id) => {
    console.log('Deleting meme with ID:', id);
    fetch('http://localhost:5000/api/memes/${id}', {
      method: 'DELETE',
      headers: { Authorization: 'Bearer ${token}' },
    })
      .then((res) => res.json())
      .then((data) => {
        console.log('Delete response:', data);
        setMemes(memes.filter((meme) => meme.id !== id));
        alert(data.message || 'Meme deleted');
      })
      .catch((err) => console.error('Delete error:', err));
  };

  return (
    <div>
      <h2>Meme Feed</h2>
      {memes.length === 0 ? (
        <p>No memes available</p>
      ) : (
        memes.map((meme) => (
          <div key={meme.id} style={{ margin: '10px 0' }}>
            <h3>{meme.title || 'Untitled'}</h3>
            <img src={'http://localhost:5000${meme.imageUrl}'} alt={meme.title || 'Meme'} style={{ maxWidth: '300px' }} />
            <p>Category: {meme.category || 'Unknown'}</p>
            <button onClick={() => shareToX(meme)} style={{ marginRight: '10px' }}>Share to X</button>
            <button onClick={() => deleteMeme(meme.id)}>Delete</button>
          </div>
        ))
      )}
    </div>
  );
}

export default MemeFeed;