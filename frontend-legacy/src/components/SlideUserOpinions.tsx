import { useState } from 'react';

interface Opinion {
  id: number;
  text: string;
}

export default function SlideUserOpinions() {
  const [opinions, setOpinions] = useState<Opinion[]>([]);
  const [text, setText] = useState('');

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!text.trim()) return;
    setOpinions((prev) => [...prev, { id: Date.now(), text: text.trim() }]);
    setText('');
  }

  return (
    <div className="slide">
      <div className="user-opinions">
        <h2>User Opinions</h2>
        <form onSubmit={handleSubmit}>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Share your opinion..."
            required
          ></textarea>
          <button type="submit">Submit</button>
        </form>
        <div id="opinions-list">
          {opinions.map((op) => (
            <div key={op.id} className="opinion-item">
              {op.text}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
