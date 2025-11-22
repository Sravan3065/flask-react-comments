// frontend/src/CommentsPanel.jsx
import React, { useEffect, useState } from 'react';
import './App.css';


export default function CommentsPanel({ taskId, apiRoot }) {
  const [comments, setComments] = useState([]);
  const [author, setAuthor] = useState('');
  const [content, setContent] = useState('');
  const [editing, setEditing] = useState(null); // {id, author, content}
  const base = apiRoot.replace(/\/$/, '');

  useEffect(() => {
    fetchComments();
  }, [taskId]);

  async function fetchComments() {
    try {
      const res = await fetch(`${base}/tasks/${taskId}/comments`);
      if (!res.ok) {
        console.warn('Failed to load comments', res.status);
        setComments([]);
        return;
      }
      const data = await res.json();
      setComments(data);
    } catch (err) {
      console.error('Error fetching comments', err);
      setComments([]);
    }
  }

  async function handleAdd(e) {
    e?.preventDefault();
    if (!author.trim() || !content.trim()) return alert('Enter author and content');
    try {
      const res = await fetch(`${base}/tasks/${taskId}/comments`, {
        method: 'POST',
        headers: {'Content-Type':'application/json'},
        body: JSON.stringify({author: author.trim(), content: content.trim()})
      });
      if (!res.ok) {
        const body = await res.text();
        console.error('Add failed', res.status, body);
        alert('Failed to add comment');
        return;
      }
      setAuthor('');
      setContent('');
      await fetchComments();
    } catch (err) {
      console.error('Add error', err);
      alert('Failed to add comment');
    }
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this comment?')) return;
    try {
      const res = await fetch(`${base}/tasks/${taskId}/comments/${id}`, { method: 'DELETE' });
      if (res.status === 204) {
        await fetchComments();
      } else {
        const body = await res.text();
        console.error('Delete failed', res.status, body);
        alert('Delete failed');
      }
    } catch (err) {
      console.error('Delete error', err);
      alert('Delete failed');
    }
  }

  function startEdit(c) {
    setEditing({ id: c.id, author: c.author || '', content: c.content || '' });
  }

  function cancelEdit() {
    setEditing(null);
  }

  async function commitEdit(e) {
    e?.preventDefault();
    if (!editing.author.trim() || !editing.content.trim()) return alert('Author and content required');
    try {
      const res = await fetch(`${base}/tasks/${taskId}/comments/${editing.id}`, {
        method: 'PUT',
        headers: {'Content-Type':'application/json'},
        body: JSON.stringify({ author: editing.author.trim(), content: editing.content.trim() })
      });
      if (!res.ok) {
        const body = await res.text();
        console.error('Update failed', res.status, body);
        alert('Update failed');
        return;
      }
      setEditing(null);
      await fetchComments();
    } catch (err) {
      console.error('Update error', err);
      alert('Update failed');
    }
  }

  return (
    <div style={{ maxWidth: 900, margin: '0 auto', padding: 20, fontFamily: 'Arial, sans-serif' }}>
      <h3>Comments for Task {taskId}</h3>

      <form onSubmit={handleAdd} style={{ marginBottom: 12 }}>
        <input
          placeholder="Author"
          value={author}
          onChange={e => setAuthor(e.target.value)}
          style={{ marginRight: 8 }}
          required
        />
        <input
          placeholder="Content"
          value={content}
          onChange={e => setContent(e.target.value)}
          style={{ marginRight: 8, width: 360 }}
          required
        />
        <button type="submit">Add</button>
      </form>

      <ul>
        {comments.map(c => (
          <li key={c.id} style={{ marginBottom: 8 }}>
            <strong>{c.author}</strong>: {c.content}
            {' '}
            <button onClick={() => startEdit(c)} style={{ marginLeft: 8 }}>Edit</button>
            {' '}
            <button onClick={() => handleDelete(c.id)} style={{ marginLeft: 4 }}>Delete</button>
          </li>
        ))}
      </ul>

      {editing && (
        <div style={{ border: '1px solid #ddd', padding: 12, marginTop: 20, maxWidth: 600 }}>
          <h4>Editing comment #{editing.id}</h4>
          <form onSubmit={commitEdit}>
            <div style={{ marginBottom: 8 }}>
              <input
                value={editing.author}
                onChange={e => setEditing({ ...editing, author: e.target.value })}
                placeholder="Author"
                required
              />
            </div>
            <div style={{ marginBottom: 8 }}>
              <input
                value={editing.content}
                onChange={e => setEditing({ ...editing, content: e.target.value })}
                placeholder="Content"
                style={{ width: '100%' }}
                required
              />
            </div>
            <button type="submit">Save</button>
            {' '}
            <button type="button" onClick={cancelEdit}>Cancel</button>
          </form>
        </div>
      )}
    </div>
  );
}
