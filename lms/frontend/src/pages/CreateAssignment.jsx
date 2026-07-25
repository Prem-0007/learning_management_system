import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../api/axios';
import Layout from '../components/Layout';

const emptyForm = { title: '', instructions: '', dueDate: '' };

const CreateAssignment = () => {
  const { courseId, id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(isEdit);
  const [resolvedCourseId, setResolvedCourseId] = useState(courseId);

  useEffect(() => {
    if (!isEdit) return;
    api.get(`/assignments/${id}`).then(({ data }) => {
      setForm({
        title: data.title,
        instructions: data.instructions,
        dueDate: data.dueDate.slice(0, 10)
      });
      setResolvedCourseId(data.course._id);
      setLoading(false);
    });
  }, [id, isEdit]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      if (isEdit) {
        await api.put(`/assignments/${id}`, form);
        navigate(`/assignments/${id}`);
      } else {
        const { data } = await api.post('/assignments', { ...form, course: courseId });
        navigate(`/assignments/${data._id}`);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Save failed');
    }
    setBusy(false);
  };

  if (loading) return <Layout><div className="full-loader"><div className="spinner" /></div></Layout>;

  return (
    <Layout>
      <h1 className="page-title">{isEdit ? 'Edit Assignment' : 'Create Assignment'}</h1>

      <form className="form-card glass" onSubmit={handleSubmit}>
        {error && <div className="error-msg">{error}</div>}

        <label>Title</label>
        <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />

        <label>Instructions</label>
        <textarea
          rows={5}
          value={form.instructions}
          onChange={(e) => setForm({ ...form, instructions: e.target.value })}
          required
        />

        <label>Due Date</label>
        <input type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} required />

        <button type="submit" disabled={busy}>{busy ? 'Saving...' : isEdit ? 'Save Changes' : 'Create Assignment'}</button>
      </form>
    </Layout>
  );
};

export default CreateAssignment;
