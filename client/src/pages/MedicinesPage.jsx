import React, { useState } from 'react';
import MedicineForm from '../components/MedicineForm';
import MedicineCard from '../components/MedicineCard';
import { PlusIcon } from '../components/Icons';

export default function MedicinesPage({ medicines, onCreate, onUpdate, onDelete }) {
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);

  const handleSave = async (data) => {
    if (editing) { await onUpdate(editing.id, data); }
    else { await onCreate(data); }
    setShowForm(false);
    setEditing(null);
  };

  return (
    <div>
      <div className="tab-header">
        <p className="tab-desc">Track all tablets & injections, their dosage, and when they expire.</p>
        <button className="btn-primary" onClick={() => { setEditing(null); setShowForm(true); }}>
          <PlusIcon /> Add Medicine
        </button>
      </div>
      {showForm && (
        <MedicineForm
          initial={editing}
          onSave={handleSave}
          onCancel={() => { setShowForm(false); setEditing(null); }}
        />
      )}
      <div className="card-grid stagger">
        {medicines.map(med => (
          <MedicineCard
            key={med.id}
            med={med}
            onEdit={() => { setEditing(med); setShowForm(true); }}
            onDelete={() => onDelete(med.id)}
          />
        ))}
      </div>
      {medicines.length === 0 && (
        <div className="empty-state">
          <div className="empty-state-icon">💊</div>
          <p>No medicines added yet. Click "Add Medicine" to get started.</p>
        </div>
      )}
    </div>
  );
}
