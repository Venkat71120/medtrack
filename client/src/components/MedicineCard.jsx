import React from 'react';
import { FREQUENCIES, formatDate, formatCurrency, calcDaysRemaining, calcExpiryDate, getPerDay } from '../utils/helpers';
import { EditIcon, TrashIcon } from './Icons';

export default function MedicineCard({ med, onEdit, onDelete }) {
  const daysLeft = calcDaysRemaining(med);
  const expiry = calcExpiryDate(med);
  const perDay = getPerDay(med);
  const monthCost = med.costPerUnit * perDay * 30;

  const borderColor = daysLeft <= 2 ? 'var(--accent-red)' : daysLeft <= 5 ? 'var(--accent-amber)' : 'var(--accent-teal)';
  const footerBg = daysLeft <= 2 ? 'var(--accent-red-light)' : daysLeft <= 5 ? 'var(--accent-amber-light)' : 'var(--accent-teal-light)';
  const footerColor = daysLeft <= 2 ? 'var(--accent-red)' : daysLeft <= 5 ? 'var(--accent-amber)' : 'var(--accent-teal)';
  const statusColor = daysLeft <= 2 ? 'var(--accent-red)' : daysLeft <= 5 ? 'var(--accent-amber)' : 'var(--accent-teal)';

  return (
    <div className="card" style={{ borderLeft: `4px solid ${borderColor}` }}>
      <div className="card-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: 26 }}>{med.type === 'injection' ? '💉' : med.type === 'syrup' ? '🧴' : '💊'}</span>
          <div>
            <div className="card-title">{med.name}</div>
            <div className="card-type" style={{ textTransform: 'capitalize' }}>{med.type}</div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 6 }}>
          <button className="btn-icon" onClick={onEdit}><EditIcon /></button>
          <button className="btn-icon danger" onClick={onDelete}><TrashIcon /></button>
        </div>
      </div>
      <div className="card-body">
        <div className="card-row"><span className="card-label">Units:</span><span className="card-value">{med.units}</span></div>
        <div className="card-row"><span className="card-label">Frequency:</span><span className="card-value">{med.frequency === 'custom' ? `${med.customPerDay}/day` : FREQUENCIES[med.frequency]?.label}</span></div>
        <div className="card-row"><span className="card-label">Timing:</span><span className="card-value">{med.timing || '—'}</span></div>
        <div className="card-row"><span className="card-label">Cost/Unit:</span><span className="card-value">{formatCurrency(med.costPerUnit)}</span></div>
        <div className="card-row"><span className="card-label">Monthly Cost:</span><span className="card-value" style={{ fontWeight: 700, color: 'var(--accent-amber)' }}>{formatCurrency(monthCost)}</span></div>
        <div className="card-row"><span className="card-label">Started:</span><span className="card-value">{formatDate(med.startDate)}</span></div>
        <div className="card-row"><span className="card-label">Expires:</span><span className="card-value">{formatDate(expiry)}</span></div>
      </div>
      <div className="card-footer" style={{ background: footerBg, color: footerColor }}>
        <span style={{ fontWeight: 700 }}>
          {daysLeft <= 0 ? '⛔ EXPIRED — Refill now!' : `⏳ ${daysLeft} day${daysLeft !== 1 ? 's' : ''} remaining`}
        </span>
        <span style={{ fontSize: 11 }}>Notify {med.notifyDaysBefore}d before</span>
      </div>
    </div>
  );
}
