import React, { useState } from 'react';
import { addDays, today } from '../utils/helpers';
import { XIcon, CheckIcon, PlusIcon, TrashIcon } from './Icons';

export default function AppointmentForm({ initial, onSave, onCancel }) {
  const [form, setForm] = useState(
    initial || {
      doctorName: '', date: addDays(today(), 7), cost: '',
      notes: '', notifyDaysBefore: 2, tests: [],
    }
  );
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const addTest = () => set('tests', [...form.tests, { name: '', cost: 0, daysBefore: 3 }]);
  const updateTest = (i, k, v) => {
    const tests = [...form.tests];
    tests[i] = { ...tests[i], [k]: v };
    set('tests', tests);
  };
  const removeTest = (i) => set('tests', form.tests.filter((_, idx) => idx !== i));

  const handleSubmit = () => {
    if (!form.doctorName || !form.date) return;
    onSave({
      ...form,
      cost: Number(form.cost) || 0,
      notifyDaysBefore: Number(form.notifyDaysBefore) || 2,
      tests: form.tests.map(t => ({ ...t, cost: Number(t.cost) || 0, daysBefore: Number(t.daysBefore) || 3 })),
    });
  };

  return (
    <div className="form-overlay">
      <div className="form-card">
        <div className="form-header">
          <h3 className="form-title">{initial ? 'Edit Appointment' : 'Add Appointment'}</h3>
          <button className="close-btn" onClick={onCancel}><XIcon /></button>
        </div>
        <div className="form-grid">
          <div>
            <label className="form-label">Doctor Name *</label>
            <input className="form-input" value={form.doctorName} onChange={e => set('doctorName', e.target.value)} placeholder="Dr. Sharma (Cardiologist)" />
          </div>
          <div>
            <label className="form-label">Appointment Date *</label>
            <input className="form-input" type="date" value={form.date} onChange={e => set('date', e.target.value)} />
          </div>
          <div>
            <label className="form-label">Consultation Cost (₹)</label>
            <input className="form-input" type="number" value={form.cost} onChange={e => set('cost', e.target.value)} placeholder="800" />
          </div>
          <div>
            <label className="form-label">Notify (days before)</label>
            <input className="form-input" type="number" value={form.notifyDaysBefore} onChange={e => set('notifyDaysBefore', e.target.value)} />
          </div>
          <div style={{ gridColumn: '1 / -1' }}>
            <label className="form-label">Notes</label>
            <input className="form-input" value={form.notes} onChange={e => set('notes', e.target.value)} placeholder="Regular checkup" />
          </div>
        </div>

        {/* Tests */}
        <div style={{ marginTop: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <label className="form-label" style={{ margin: 0 }}>Pre-visit Tests</label>
            <button className="btn-secondary" style={{ padding: '6px 14px', fontSize: 12 }} onClick={addTest}>
              <PlusIcon /> Add Test
            </button>
          </div>
          {form.tests.map((test, i) => (
            <div key={i} style={{ display: 'flex', gap: 8, marginBottom: 10, alignItems: 'center' }}>
              <input className="form-input" style={{ flex: 2 }} value={test.name} onChange={e => updateTest(i, 'name', e.target.value)} placeholder="Test name" />
              <input className="form-input" style={{ flex: 1 }} type="number" value={test.cost} onChange={e => updateTest(i, 'cost', e.target.value)} placeholder="Cost ₹" />
              <input className="form-input" style={{ flex: 1 }} type="number" value={test.daysBefore} onChange={e => updateTest(i, 'daysBefore', e.target.value)} placeholder="Days before" title="Days before appointment" />
              <button className="btn-icon danger" onClick={() => removeTest(i)}><TrashIcon /></button>
            </div>
          ))}
        </div>

        <div className="form-actions">
          <button className="btn-secondary" onClick={onCancel}>Cancel</button>
          <button className="btn-primary" onClick={handleSubmit} disabled={!form.doctorName || !form.date}>
            <CheckIcon /> {initial ? 'Update' : 'Add Appointment'}
          </button>
        </div>
      </div>
    </div>
  );
}
