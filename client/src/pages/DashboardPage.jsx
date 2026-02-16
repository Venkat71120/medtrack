import React from 'react';
import { formatCurrency, formatDate, calcDaysRemaining, calcExpiryDate, getPerDay, FREQUENCIES } from '../utils/helpers';
import { PillIcon, CalendarIcon, RupeeIcon, BellIcon, AlertIcon } from '../components/Icons';

export default function DashboardPage({ dashboard, notificationEmail }) {
  if (!dashboard) return <div className="empty-state"><div className="empty-state-icon">⏳</div><p>Loading dashboard...</p></div>;

  const { alerts, summary, medicines } = dashboard;
  const criticalAlerts = alerts.filter(a => a.type === 'critical' || a.type === 'warning');

  return (
    <div className="stagger">
      {/* Summary Cards */}
      <div className="summary-row">
        <SummaryCard label="Active Medicines" value={summary.activeMedicines} accent="var(--accent-blue)" icon={<PillIcon />} sub={`${summary.medsExpiringSoon.length} expiring soon`} />
        <SummaryCard label="Upcoming Appointments" value={summary.upcomingAppointments} accent="var(--accent-violet)" icon={<CalendarIcon />} sub="Next 30 days" />
        <SummaryCard label="Monthly Expense (Est.)" value={formatCurrency(summary.totalMonthly)} accent="var(--accent-teal)" icon={<RupeeIcon />} sub="Medicines + Visits + Tests" />
        <SummaryCard label="Active Alerts" value={criticalAlerts.length} accent={criticalAlerts.length > 0 ? 'var(--accent-red)' : 'var(--text-muted)'} icon={<BellIcon />} sub={criticalAlerts.length > 0 ? 'Action required' : 'All good!'} />
      </div>

      {/* Budget warning banner */}
      {summary.medsExpiringSoon.length > 0 && (
        <div className="budget-banner">
          <div className="budget-banner-icon">⚠️</div>
          <div>
            <div className="budget-banner-title">
              {summary.medsExpiringSoon.length} medicine{summary.medsExpiringSoon.length > 1 ? 's' : ''} need to be purchased in next 7 days
            </div>
            <div className="budget-banner-text">
              Be prepared to arrange a budget of <strong>{formatCurrency(summary.refillCost)}</strong> for refills.
              {notificationEmail && <> Notification will be sent to <strong>{notificationEmail}</strong>.</>}
            </div>
            <div className="budget-banner-meds">
              {summary.medsExpiringSoon.map(m => (
                <span key={m.id} className="budget-med-chip">
                  {m.name} — {m.daysLeft} days left — {formatCurrency(m.costPerUnit * getPerDay(m) * 30)}/month
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Two columns */}
      <div className="dash-columns">
        <div className="dash-col">
          <h3 className="section-title">🔔 Active Alerts</h3>
          {alerts.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>No active alerts. Everything is on track!</p>
          ) : (
            alerts.map(a => (
              <div key={a.id} className="alert-row" style={{ borderLeftColor: a.type === 'critical' ? 'var(--accent-red)' : a.type === 'warning' ? 'var(--accent-amber)' : 'var(--accent-blue)' }}>
                <span className="alert-row-title">
                  {a.type === 'critical' && <span style={{ color: 'var(--accent-red)', marginRight: 6 }}><AlertIcon /></span>}
                  {a.title}
                </span>
                <span className="alert-row-sub">{a.subtitle}</span>
              </div>
            ))
          )}
        </div>
        <div className="dash-col">
          <h3 className="section-title">💊 Medicine Status</h3>
          {medicines.map(med => {
            const daysLeft = calcDaysRemaining(med);
            const perDay = getPerDay(med);
            const totalDays = Math.floor(med.units / perDay);
            const elapsed = totalDays - daysLeft;
            const pct = totalDays > 0 ? Math.min(100, Math.max(0, (elapsed / totalDays) * 100)) : 100;
            const color = pct > 80 ? 'var(--accent-red)' : pct > 60 ? 'var(--accent-amber)' : 'var(--accent-teal)';
            const statusColor = daysLeft <= 2 ? 'var(--accent-red)' : daysLeft <= 5 ? 'var(--accent-amber)' : 'var(--accent-teal)';
            return (
              <div key={med.id} className="med-timeline">
                <div className="med-timeline-header">
                  <span className="med-timeline-name">
                    {med.type === 'injection' ? '💉' : '💊'} {med.name}
                  </span>
                  <span style={{ fontSize: 12, fontWeight: 700, color: statusColor }}>{daysLeft} days left</span>
                </div>
                <div className="progress-bar">
                  <div className="progress-fill" style={{ width: `${pct}%`, background: color }} />
                </div>
                <div className="med-timeline-footer">
                  <span>{med.timing}</span>
                  <span>Expires: {formatDate(calcExpiryDate(med))}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function SummaryCard({ label, value, accent, icon, sub }) {
  return (
    <div className="summary-card" style={{ borderTop: `3px solid ${accent}` }}>
      <div className="summary-card-header">
        <span className="summary-card-label">{label}</span>
        <span style={{ color: accent, opacity: 0.7 }}>{icon}</span>
      </div>
      <div className="summary-card-value">{value}</div>
      <div className="summary-card-sub">{sub}</div>
    </div>
  );
}
