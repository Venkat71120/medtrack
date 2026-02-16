import React, { useState, useEffect, useCallback } from 'react';
import { api } from './utils/api';
import { DashboardIcon, PillIcon, CalendarIcon, RupeeIcon, BellIcon, XIcon, AlertIcon } from './components/Icons';
import DashboardPage from './pages/DashboardPage';
import MedicinesPage from './pages/MedicinesPage';
import AppointmentsPage from './pages/AppointmentsPage';
import BudgetPage from './pages/BudgetPage';
import { formatCurrency } from './utils/helpers';

const TABS = [
  { id: 'dashboard', label: 'Dashboard', icon: <DashboardIcon /> },
  { id: 'medicines', label: 'Medicines', icon: <PillIcon /> },
  { id: 'appointments', label: 'Appointments', icon: <CalendarIcon /> },
  { id: 'budget', label: 'Budget', icon: <RupeeIcon /> },
];

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [medicines, setMedicines] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [dashboard, setDashboard] = useState(null);
  const [notificationEmail, setNotificationEmail] = useState('');
  const [showNotifPanel, setShowNotifPanel] = useState(false);
  const [loading, setLoading] = useState(true);

  // ── Load all data ──
  const loadData = useCallback(async () => {
    try {
      const [meds, appts, dash, settings] = await Promise.all([
        api.getMedicines(),
        api.getAppointments(),
        api.getDashboard(),
        api.getSettings(),
      ]);
      setMedicines(meds);
      setAppointments(appts);
      setDashboard(dash);
      setNotificationEmail(settings.notification_email || '');
    } catch (err) {
      console.error('Failed to load data:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  // ── Medicine CRUD ──
  const createMedicine = async (data) => {
    await api.createMedicine(data);
    loadData();
  };
  const updateMedicine = async (id, data) => {
    await api.updateMedicine(id, data);
    loadData();
  };
  const deleteMedicine = async (id) => {
    if (confirm('Delete this medicine?')) {
      await api.deleteMedicine(id);
      loadData();
    }
  };

  // ── Appointment CRUD ──
  const createAppointment = async (data) => {
    await api.createAppointment(data);
    loadData();
  };
  const updateAppointment = async (id, data) => {
    await api.updateAppointment(id, data);
    loadData();
  };
  const deleteAppointment = async (id) => {
    if (confirm('Delete this appointment?')) {
      await api.deleteAppointment(id);
      loadData();
    }
  };

  // ── Settings ──
  const saveEmail = async (email) => {
    setNotificationEmail(email);
    try {
      await api.updateSettings({ notification_email: email });
    } catch (e) { /* silent */ }
  };

  const alerts = dashboard?.alerts || [];

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', background: 'var(--bg-deep)', color: 'var(--text-muted)', fontFamily: 'var(--font-display)', fontSize: 20 }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 52, marginBottom: 16 }}>💊</div>
          <div>Loading MedTrack...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="app-layout">
      {/* ── Sidebar ── */}
      <nav className="sidebar">
        <div className="sidebar-logo">
          <div className="sidebar-logo-icon">💊</div>
          <div className="sidebar-logo-text">MedTrack</div>
          <div className="sidebar-logo-sub">Medicine Manager</div>
        </div>
        <div className="sidebar-nav">
          {TABS.map(tab => (
            <button
              key={tab.id}
              className={`nav-btn ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          ))}
        </div>
        <div className="sidebar-footer">
          <label>Notification Email</label>
          <input
            type="email"
            value={notificationEmail}
            onChange={e => saveEmail(e.target.value)}
            placeholder="your@email.com"
          />
        </div>
      </nav>

      {/* ── Main ── */}
      <main className="main-area">
        {/* Top bar */}
        <header className="top-bar">
          <div>
            <h1 className="page-title">{TABS.find(t => t.id === activeTab)?.label}</h1>
            <p className="page-date">
              {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
            </p>
          </div>
          <button className="notif-btn" onClick={() => setShowNotifPanel(!showNotifPanel)}>
            <BellIcon />
            {alerts.length > 0 && <span className="notif-badge">{alerts.length}</span>}
          </button>
        </header>

        {/* Notification panel */}
        {showNotifPanel && (
          <div className="notif-panel">
            <div className="notif-panel-header">
              <span>Notifications ({alerts.length})</span>
              <button className="close-btn" onClick={() => setShowNotifPanel(false)}><XIcon /></button>
            </div>
            {alerts.length === 0 ? (
              <p style={{ padding: 20, color: 'var(--text-muted)', textAlign: 'center' }}>All clear! No urgent notifications.</p>
            ) : (
              alerts.map(a => (
                <div key={a.id} className="notif-item" style={{ borderLeft: `4px solid ${a.type === 'critical' ? 'var(--accent-red)' : a.type === 'warning' ? 'var(--accent-amber)' : 'var(--accent-blue)'}` }}>
                  <span className="notif-item-title">
                    {a.type === 'critical' && <span style={{ color: 'var(--accent-red)' }}><AlertIcon /></span>}
                    {a.title}
                  </span>
                  <span className="notif-item-sub">{a.subtitle}</span>
                </div>
              ))
            )}
            {dashboard?.summary?.medsExpiringSoon?.length > 0 && (
              <div className="notif-budget-alert">
                ⚠️ {dashboard.summary.medsExpiringSoon.length} medicine(s) need to be bought in next 7 days.
                Be prepared to arrange a budget of <strong>{formatCurrency(dashboard.summary.refillCost)}</strong>.
                {notificationEmail && <div style={{ marginTop: 6, fontSize: 11, color: 'var(--text-muted)' }}>Notification sent to: {notificationEmail}</div>}
              </div>
            )}
          </div>
        )}

        {/* Content */}
        <div className="content">
          {activeTab === 'dashboard' && <DashboardPage dashboard={dashboard} notificationEmail={notificationEmail} />}
          {activeTab === 'medicines' && <MedicinesPage medicines={medicines} onCreate={createMedicine} onUpdate={updateMedicine} onDelete={deleteMedicine} />}
          {activeTab === 'appointments' && <AppointmentsPage appointments={appointments} onCreate={createAppointment} onUpdate={updateAppointment} onDelete={deleteAppointment} />}
          {activeTab === 'budget' && <BudgetPage dashboard={dashboard} />}
        </div>
      </main>
    </div>
  );
}
