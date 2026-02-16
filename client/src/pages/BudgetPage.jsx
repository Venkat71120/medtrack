import React from 'react';
import { formatCurrency, formatDate, calcDaysRemaining, getPerDay, FREQUENCIES, daysBetween, today } from '../utils/helpers';

export default function BudgetPage({ dashboard }) {
  if (!dashboard) return <div className="empty-state"><div className="empty-state-icon">⏳</div><p>Loading...</p></div>;

  const { summary, medicines } = dashboard;

  const medicineMonthly = medicines.reduce((sum, med) => {
    return sum + med.costPerUnit * getPerDay(med) * 30;
  }, 0);

  const upcomingAppts = (dashboard.alerts || []).filter(a => a.category === 'appointment');

  return (
    <div className="stagger">
      <p className="tab-desc" style={{ marginBottom: 24 }}>Complete cost breakdown for all medical expenses.</p>

      {/* Grand total */}
      <div className="budget-total">
        <div className="budget-total-label">Estimated Monthly Medical Expense</div>
        <div className="budget-total-value">{formatCurrency(summary.totalMonthly)}</div>
        <div className="budget-chips">
          <span className="budget-chip">💊 Medicines: {formatCurrency(summary.medicineMonthly)}</span>
          <span className="budget-chip">🏥 Doctor Visits: {formatCurrency(summary.appointmentCost)}</span>
          <span className="budget-chip">🧪 Tests: {formatCurrency(summary.testCost)}</span>
        </div>
      </div>

      {/* Urgent refills */}
      {summary.medsExpiringSoon.length > 0 && (
        <div className="urgent-box">
          <h3 className="section-title" style={{ margin: 0, color: 'var(--accent-amber)' }}>
            ⚡ Urgent: {summary.medsExpiringSoon.length} medicine{summary.medsExpiringSoon.length > 1 ? 's' : ''} need refill within 7 days
          </h3>
          <p style={{ fontSize: 14, color: 'var(--text-muted)', margin: '8px 0 16px' }}>
            Estimated budget needed: <strong style={{ color: 'var(--accent-amber)' }}>{formatCurrency(summary.refillCost)}</strong>
          </p>
          <table>
            <thead>
              <tr><th>Medicine</th><th>Days Left</th><th>Cost/Unit</th><th>Monthly Cost</th></tr>
            </thead>
            <tbody>
              {summary.medsExpiringSoon.map(med => (
                <tr key={med.id}>
                  <td>{med.type === 'injection' ? '💉' : '💊'} {med.name}</td>
                  <td style={{ color: med.daysLeft <= 2 ? 'var(--accent-red)' : 'var(--accent-amber)', fontWeight: 700 }}>{med.daysLeft}</td>
                  <td>{formatCurrency(med.costPerUnit)}</td>
                  <td style={{ fontWeight: 700 }}>{formatCurrency(med.costPerUnit * getPerDay(med) * 30)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* All medicine costs */}
      <div style={{ marginTop: 24 }}>
        <h3 className="section-title">💊 All Medicine Costs</h3>
        <table>
          <thead>
            <tr><th>Medicine</th><th>Type</th><th>Frequency</th><th>Cost/Unit</th><th>Daily Cost</th><th>Monthly Cost</th></tr>
          </thead>
          <tbody>
            {medicines.map(med => {
              const perDay = getPerDay(med);
              const daily = med.costPerUnit * perDay;
              const monthly = daily * 30;
              return (
                <tr key={med.id}>
                  <td>{med.name}</td>
                  <td style={{ textTransform: 'capitalize' }}>{med.type}</td>
                  <td>{med.frequency === 'custom' ? `${med.customPerDay}/day` : FREQUENCIES[med.frequency]?.label}</td>
                  <td>{formatCurrency(med.costPerUnit)}</td>
                  <td>{formatCurrency(daily)}</td>
                  <td style={{ fontWeight: 700 }}>{formatCurrency(monthly)}</td>
                </tr>
              );
            })}
            <tr>
              <td colSpan="5" style={{ textAlign: 'right', fontWeight: 700, color: 'var(--text-muted)' }}>Total Medicine Cost / Month:</td>
              <td style={{ fontWeight: 900, color: 'var(--accent-blue)', fontSize: 16 }}>{formatCurrency(medicineMonthly)}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
