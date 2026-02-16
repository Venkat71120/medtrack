import React, { useState } from 'react';
import AppointmentForm from '../components/AppointmentForm';
import AppointmentCard from '../components/AppointmentCard';
import { PlusIcon } from '../components/Icons';

export default function AppointmentsPage({ appointments, onCreate, onUpdate, onDelete }) {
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
        <p className="tab-desc">Manage doctor visits, pre-visit tests, and associated costs.</p>
        <button className="btn-primary" onClick={() => { setEditing(null); setShowForm(true); }}>
          <PlusIcon /> Add Appointment
        </button>
      </div>
      {showForm && (
        <AppointmentForm
          initial={editing}
          onSave={handleSave}
          onCancel={() => { setShowForm(false); setEditing(null); }}
        />
      )}
      <div className="card-grid stagger">
        {appointments.map(appt => (
          <AppointmentCard
            key={appt.id}
            appt={appt}
            onEdit={() => { setEditing(appt); setShowForm(true); }}
            onDelete={() => onDelete(appt.id)}
          />
        ))}
      </div>
      {appointments.length === 0 && (
        <div className="empty-state">
          <div className="empty-state-icon">📅</div>
          <p>No appointments yet. Click "Add Appointment" to schedule one.</p>
        </div>
      )}
    </div>
  );
}
