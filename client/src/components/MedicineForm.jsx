import React, { useState } from 'react';
import { FREQUENCIES, today } from '../utils/helpers';
import { XIcon, CheckIcon } from './Icons';

export default function MedicineForm({ initial, onSave, onCancel }) {
  const [form, setForm] = useState(
    initial || {
      name: '', type: 'tablet', units: '', frequency: 'twice_daily',
      customPerDay: 2, costPerUnit: '', startDate: today(),
      timing: 'After food', notifyDaysBefore: 3, notifyEmail: '', notes: '',
    }
  );
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = () => {
    if (!form.name || !form.units) return;
    onSave({ ...form, units: Number(form.units), costPerUnit: Number(form.costPerUnit) || 0, customPerDay: Number(form.customPerDay) || 2, notifyDaysBefore: Number(form.notifyDaysBefore) || 3 });
  };

  return (
    <div className="form-overlay">
      <div className="form-card">
        <div className="form-header">
          <h3 className="form-title">{initial ? 'Edit Medicine' : 'Add New Medicine'}</h3>
          <button className="close-btn" onClick={onCancel}><XIcon /></button>
        </div>
        <div className="form-grid">
          <div>
            <label className="form-label">Medicine Name *</label>
            <input className="form-input" value={form.name} onChange={e => set('name', e.target.value)} placeholder="e.g. Metformin 500mg" />
          </div>
          <div>
            <label className="form-label">Type</label>
            <select className="form-input" value={form.type} onChange={e => set('type', e.target.value)}>
              <option value="tablet">Tablet</option>
              <option value="injection">Injection</option>
              <option value="syrup">Syrup</option>
              <option value="capsule">Capsule</option>
            </select>
          </div>
          <div>
            <label className="form-label">Units Purchased *</label>
            <input className="form-input" type="number" value={form.units} onChange={e => set('units', e.target.value)} placeholder="e.g. 15" />
          </div>
          <div>
            <label className="form-label">Frequency *</label>
            <select className="form-input" value={form.frequency} onChange={e => set('frequency', e.target.value)}>
              {Object.entries(FREQUENCIES).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
            </select>
          </div>
          {form.frequency === 'custom' && (
            <div>
              <label className="form-label">Doses per Day</label>
              <input className="form-input" type="number" value={form.customPerDay} onChange={e => set('customPerDay', e.target.value)} />
            </div>
          )}
          <div>
            <label className="form-label">Cost per Unit (₹) *</label>
            <input className="form-input" type="number" value={form.costPerUnit} onChange={e => set('costPerUnit', e.target.value)} placeholder="e.g. 5" />
          </div>
          <div>
            <label className="form-label">Start Date</label>
            <input className="form-input" type="date" value={form.startDate} onChange={e => set('startDate', e.target.value)} />
          </div>
          <div>
            <label className="form-label">Timing / Instructions</label>
            <input className="form-input" value={form.timing} onChange={e => set('timing', e.target.value)} placeholder="Morning & Evening after food" />
          </div>
          <div>
            <label className="form-label">Notify (days before expiry)</label>
            <input className="form-input" type="number" value={form.notifyDaysBefore} onChange={e => set('notifyDaysBefore', e.target.value)} />
          </div>
          <div>
            <label className="form-label">Notify Email (override)</label>
            <input className="form-input" type="email" value={form.notifyEmail} onChange={e => set('notifyEmail', e.target.value)} placeholder="override@email.com" />
          </div>
          <div style={{ gridColumn: '1 / -1' }}>
            <label className="form-label">Notes</label>
            <input className="form-input" value={form.notes} onChange={e => set('notes', e.target.value)} placeholder="Any additional notes..." />
          </div>
        </div>
        <div className="form-actions">
          <button className="btn-secondary" onClick={onCancel}>Cancel</button>
          <button className="btn-primary" onClick={handleSubmit} disabled={!form.name || !form.units}>
            <CheckIcon /> {initial ? 'Update' : 'Add Medicine'}
          </button>
        </div>
      </div>
    </div>
  );
}
