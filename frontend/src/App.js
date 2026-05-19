import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8080';

function App() {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Form state
  const [showForm, setShowForm] = useState(false);
  const [editingNote, setEditingNote] = useState(null);
  const [formTitle, setFormTitle] = useState('');
  const [formContent, setFormContent] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Delete confirm
  const [deleteId, setDeleteId] = useState(null);

  const showMsg = (msg, type = 'success') => {
    if (type === 'success') setSuccess(msg);
    else setError(msg);
    setTimeout(() => { setSuccess(''); setError(''); }, 3000);
  };

  const fetchNotes = async () => {
    try {
      const res = await axios.get(`${API_URL}/api/notes`);
      setNotes(res.data.data);
    } catch {
      setError('Gagal memuat catatan. Pastikan backend berjalan.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchNotes(); }, []);

  const openAddForm = () => {
    setEditingNote(null);
    setFormTitle('');
    setFormContent('');
    setShowForm(true);
  };

  const openEditForm = (note) => {
    setEditingNote(note);
    setFormTitle(note.title);
    setFormContent(note.content);
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingNote(null);
    setFormTitle('');
    setFormContent('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formTitle.trim()) return;
    setSubmitting(true);
    try {
      if (editingNote) {
        await axios.put(`${API_URL}/api/notes/${editingNote.id}`, {
          title: formTitle,
          content: formContent,
        });
        showMsg('Catatan berhasil diperbarui!');
      } else {
        await axios.post(`${API_URL}/api/notes`, {
          title: formTitle,
          content: formContent,
        });
        showMsg('Catatan berhasil ditambahkan!');
      }
      closeForm();
      fetchNotes();
    } catch {
      showMsg('Operasi gagal. Coba lagi.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`${API_URL}/api/notes/${id}`);
      showMsg('Catatan berhasil dihapus!');
      setDeleteId(null);
      fetchNotes();
    } catch {
      showMsg('Gagal menghapus catatan.', 'error');
    }
  };

  const formatDate = (str) => {
    const d = new Date(str);
    return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="app">
      {/* Header */}
      <header className="header">
        <div className="header-inner">
          <div className="logo">
            <span className="logo-icon">✦</span>
            <h1>Catatanku</h1>
          </div>
          <button className="btn-add" onClick={openAddForm}>
            <span>+</span> Tambah Catatan
          </button>
        </div>
      </header>

      {/* Toast notifications */}
      {success && <div className="toast toast-success">{success}</div>}
      {error && <div className="toast toast-error">{error}</div>}

      {/* Main content */}
      <main className="main">
        {loading ? (
          <div className="loading">
            <div className="spinner" />
            <p>Memuat catatan...</p>
          </div>
        ) : notes.length === 0 ? (
          <div className="empty">
            <div className="empty-icon">📝</div>
            <h2>Belum ada catatan</h2>
            <p>Mulai dengan menambahkan catatan pertama Anda.</p>
            <button className="btn-add" onClick={openAddForm}>Buat Catatan</button>
          </div>
        ) : (
          <div className="notes-grid">
            {notes.map((note, i) => (
              <div className="note-card" key={note.id} style={{ animationDelay: `${i * 0.05}s` }}>
                <div className="note-tag">#{note.id}</div>
                <h3 className="note-title">{note.title}</h3>
                {note.content && <p className="note-content">{note.content}</p>}
                <div className="note-footer">
                  <span className="note-date">{formatDate(note.updated_at)}</span>
                  <div className="note-actions">
                    <button className="btn-edit" onClick={() => openEditForm(note)}>Edit</button>
                    <button className="btn-delete" onClick={() => setDeleteId(note.id)}>Hapus</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Modal Form */}
      {showForm && (
        <div className="modal-overlay" onClick={closeForm}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingNote ? 'Edit Catatan' : 'Catatan Baru'}</h2>
              <button className="modal-close" onClick={closeForm}>×</button>
            </div>
            <form onSubmit={handleSubmit} className="modal-form">
              <div className="form-group">
                <label>Judul *</label>
                <input
                  type="text"
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  placeholder="Masukkan judul catatan..."
                  required
                  autoFocus
                />
              </div>
              <div className="form-group">
                <label>Isi Catatan</label>
                <textarea
                  value={formContent}
                  onChange={(e) => setFormContent(e.target.value)}
                  placeholder="Tulis isi catatan di sini..."
                  rows={6}
                />
              </div>
              <div className="form-actions">
                <button type="button" className="btn-cancel" onClick={closeForm}>Batal</button>
                <button type="submit" className="btn-submit" disabled={submitting}>
                  {submitting ? 'Menyimpan...' : editingNote ? 'Perbarui' : 'Simpan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirm Modal */}
      {deleteId && (
        <div className="modal-overlay" onClick={() => setDeleteId(null)}>
          <div className="modal modal-confirm" onClick={(e) => e.stopPropagation()}>
            <div className="confirm-icon">🗑️</div>
            <h2>Hapus Catatan?</h2>
            <p>Tindakan ini tidak dapat dibatalkan.</p>
            <div className="form-actions">
              <button className="btn-cancel" onClick={() => setDeleteId(null)}>Batal</button>
              <button className="btn-delete-confirm" onClick={() => handleDelete(deleteId)}>Ya, Hapus</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
