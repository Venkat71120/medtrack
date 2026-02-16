import React from 'react';
import { formatDate, formatCurrency, daysBetween, addDays, today } from '../utils/helpers';
import { EditIcon, TrashIcon } from './Icons';

export default function AppointmentCard({ appt, onEdit, onDelete }) {
  const daysToAppt = daysBetween(today(), appt.date);
  const totalTestCost = appt.tests?.reduce((s, t) => s + t.cost, 0) || 0;
  const borderColor = daysToAppt <= 2 ? 'var(--accent-red)' : daysToAppt <= 7 ? 'var(--accent-violet)' : 'var(--accent-blue)';

  return (
    <div className="card" style={{ borderLeft: `4px solid ${borderColor}` }}>
      <div className="card-header">
        <div>
          <div className="card-title">{appt.doctorName}</div>
          <div className="card-type">{formatDate(appt.date)} {daysToAppt >= 0 ? `(${daysToAppt} days away)` : '(past)'}</div>
        </div>
        <div style={{ display: 'flex', gap: 6 }}>
          <button className="btn-icon" onClick={onEdit}><EditIcon /></button>
          <button className="btn-icon danger" onClick={onDelete}><TrashIcon /></button>
        </div>
      </div>
      <div className="card-body">
        <div className="card-row"><span className="card-label">Consultation:</span><span className="card-value" style={{ fontWeight: 700 }}>{formatCurrency(appt.cost)}</span></div>
        {appt.notes && <div className="card-row"><span className="card-label">Notes:</span><span className="card-value">{appt.notes}</span></div>}
      </div>
      {appt.tests && appt.tests.length > 0 && (
        <div className="tests-section">
          <div className="tests-title">Pre-visit Tests</div>
          {appt.tests.map((test, i) => {
            const testDate = addDays(appt.date, -test.daysBefore);
            const daysToTest = daysBetween(today(), testDate);
            return (
              <div key={i} className="test-row">
                <div>
                  <span style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: 13 }}>{test.name}</span>
                  <span style={{ fontSize: 11, color: 'var(--text-muted)', marginLeft: 8 }}>
                    (Due: {formatDate(testDate)} — {daysToTest >= 0 ? `${daysToTest}d away` : 'overdue'})
                  </span>
                </div>
                <span style={{ fontWeight: 600, color: 'var(--accent-amber)', fontSize: 13 }}>{formatCurrency(test.cost)}</span>
              </div>
            );
          })}
          <div className="test-row" style={{ borderTop: '1px solid var(--border)', marginTop: 6, paddingTop: 6 }}>
            <span style={{ fontWeight: 700, color: 'var(--text-muted)', fontSize: 12 }}>Total Test Cost</span>
            <span style={{ fontWeight: 700, color: 'var(--accent-amber)' }}>{formatCurrency(totalTestCost)}</span>
          </div>
        </div>
      )}
      <div className="card-footer" style={{ background: 'var(--accent-violet-light)', color: 'var(--accent-violet)' }}>
        Total Visit Cost: <strong>{formatCurrency(appt.cost + totalTestCost)}</strong>
      </div>
    </div>
  );
}
