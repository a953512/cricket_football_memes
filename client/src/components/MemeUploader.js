import React, { useState } from 'react';

function MemeUploader({ token }) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Cricket');
  const [file, setFile] = useState(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append('title', title);
    formData.append('category', category);
    formData.append('image', file);

    fetch('http://localhost:5000/api/memes', {
      method: 'POST',
      headers: { Authorization: 'Bearer ${token}' },
      body: formData,
    })
      .then((res) => {
        console.log('Response status:', res.status); // Log status
        return res.json(); // Ensure JSON parsing
      })
      .then((data) => {
        console.log('Response data:', data); // Log full response
        alert(data.message || 'Upload complete'); // Fallback if message is missing
        setTitle('');
        setFile(null);
      })
      .catch((err) => console.error('Fetch error:', err));
  };

  return (
    <div>
      <h2>Upload a Meme</h2>
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Meme Title"
          required
        />
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="Cricket">Cricket</option>
          <option value="Football">Football</option>
        </select>
        <input
          type="file"
          onChange={(e) => setFile(e.target.files[0])}
          accept="image/*"
          required
        />
        <button type="submit">Upload</button>
      </form>
    </div>
  );
}

export default MemeUploader;