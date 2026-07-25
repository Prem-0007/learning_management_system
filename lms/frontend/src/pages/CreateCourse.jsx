import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../api/axios';
import Layout from '../components/Layout';

const CATEGORIES = ['Programming', 'Design', 'Business', 'Science', 'Mathematics', 'Language', 'Other'];

const emptyForm = { title: '', description: '', category: 'Programming', thumbnailUrl: '' };

const CreateCourse = () => {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(isEdit);

  useEffect(() => {
    if (!isEdit) return;
    api.get(`/courses/${id}`).then(({ data }) => {
      setForm({
        title: data.title,
        description: data.description,
        category: data.category,
        thumbnailUrl: data.thumbnailUrl || ''
      });
      setLoading(false);
    });
  }, [id, isEdit]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      if (isEdit) {
        await api.put(`/courses/${id}`, form);
        navigate(`/courses/${id}`);
      } else {
        const { data } = await api.post('/courses', form);
        navigate(`/courses/${data._id}`);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Save failed');
    }
    setBusy(false);
  };

  if (loading) return <Layout><div className="full-loader"><div className="spinner" /></div></Layout>;

  return (
    <Layout>
      <h1 className="page-title">{isEdit ? 'Edit Course' : 'Create Course'}</h1>

      <form className="form-card glass" onSubmit={handleSubmit}>
        {error && <div className="error-msg">{error}</div>}

        <label>Title</label>
        <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />

        <label>Description</label>
        <textarea
          rows={4}
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          required
        />

        <label>Category</label>
        <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
          {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>

        <label>Thumbnail URL (optional)</label>
        <input
          placeholder="https://..."
          value={form.thumbnailUrl}
          onChange={(e) => setForm({ ...form, thumbnailUrl: e.target.value })}
        />

        <button type="submit" disabled={busy}>{busy ? 'Saving...' : isEdit ? 'Save Changes' : 'Create Course'}</button>
      </form>
    </Layout>
  );
};

export default CreateCourse;
