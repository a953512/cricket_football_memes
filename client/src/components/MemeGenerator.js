import React, { useRef, useState } from 'react';

function MemeGenerator({ token }) {
  const [topText, setTopText] = useState('');
  const [bottomText, setBottomText] = useState('');
  const canvasRef = useRef(null);

  const generateMeme = () => {
    console.log('Generate clicked');
    const canvas = canvasRef.current;
    if (!canvas) {
      console.error('Canvas ref is null');
      return;
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      console.error('Context not available');
      return;
    }

    // Draw red background directly
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = 'red';
    ctx.fillRect(0, 0, 300, 200);
    ctx.font = '20px Arial';
    ctx.fillStyle = 'white';
    ctx.textAlign = 'center';
    ctx.fillText(topText, 150, 30);
    ctx.fillText(bottomText, 150, 180);
    console.log('Meme generated on canvas');
  };

  const uploadMeme = () => {
    console.log('Upload clicked');
    const canvas = canvasRef.current;
    if (!canvas) {
      alert('Generate a meme first!');
      return;
    }

    canvas.toBlob((blob) => {
      if (!blob) {
        console.error('Failed to convert canvas to blob');
        return;
      }
      console.log('Canvas converted to blob:', blob.size, 'bytes');
      const formData = new FormData();
      formData.append('title', topText || 'Untitled');
      formData.append('category', 'Generated');
      formData.append('image', blob, 'generated-meme.png');

      fetch('http://localhost:5000/api/memes', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      })
        .then((res) => {
          console.log('Upload response status:', res.status);
          if (!res.ok) throw new Error(`HTTP error ${res.status}`);
          return res.json();
        })
        .then((data) => {
          console.log('Upload response data:', data);
          alert(data.message || 'Meme uploaded');
          if (onUpload) onUpload(); // Trigger refresh
        })
        .catch((err) => console.error('Upload error:', err.message));
    }, 'image/png');
  };

  const saveMeme = () => {
    console.log('Save clicked');
    const canvas = canvasRef.current;
    if (!canvas) {
      alert('Generate a meme first!');
      return;
    }
    const link = document.createElement('a');
    link.download = 'meme.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  return (
    <div>
      <h2>Create a Meme</h2>
      <input type="text" value={topText} onChange={(e) => setTopText(e.target.value)} placeholder="Top Text" />
      <input type="text" value={bottomText} onChange={(e) => setBottomText(e.target.value)} placeholder="Bottom Text" />
      <button onClick={generateMeme}>Generate</button>
      <button onClick={uploadMeme}>Upload</button>
      <button onClick={saveMeme}>Save</button>
      <canvas ref={canvasRef} width={300} height={200} style={{ border: '1px solid black' }} />
    </div>
  );
}

export default MemeGenerator;
