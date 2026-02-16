const express = require('express');
const cors = require('cors');
const path = require('path');
const crypto = require('crypto');
const cron = require('node-cron');
const { getDb } = require('./db');

const app = express();
const PORT = process.env.PORT || 4000;

// Middleware
app.use(cors());
app.use(express.json());

// Serve static React build in production
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '..', 'client', 'dist')));
}

const genId = () => crypto.randomBytes(8).toString('hex');

// ──────────────────────────────────────────────────────────────────────────────
// SETTINGS
// ──────────────────────────────────────────────────────────────────────────────
app.get('/api/settings', (req, res) => {
  const db = getDb();
  const rows = db.prepare('SELECT key, value FROM settings').all();
  const settings = {};
  rows.forEach(r => { settings[r.key] = r.value; });
  res.json(settings);
});

app.put('/api/settings', (req, res) => {
  const db = getDb();
  const upsert = db.prepare('INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value');
  const entries = Object.entries(req.body);
  const tx = db.transaction(() => {
    entries.forEach(([k, v]) => upsert.run(k, String(v)));
  });
  tx();
  res.json({ success: true });
});

// ──────────────────────────────────────────────────────────────────────────────
// MEDICINES
// ──────────────────────────────────────────────────────────────────────────────
app.get('/api/medicines', (req, res) => {
  const db = getDb();
  const medicines = db.prepare('SELECT * FROM medicines WHERE active = 1 ORDER BY created_at DESC').all();
  res.json(medicines.map(formatMed));
});

app.get('/api/medicines/:id', (req, res) => {
  const db = getDb();
  const med = db.prepare('SELECT * FROM medicines WHERE id = ?').get(req.params.id);
  if (!med) return res.status(404).json({ error: 'Medicine not found' });
  res.json(formatMed(med));
});

app.post('/api/medicines', (req, res) => {
  const db = getDb();
  const id = genId();
  const b = req.body;
  db.prepare(`
    INSERT INTO medicines (id, name, type, units, frequency, custom_per_day, cost_per_unit, start_date, timing, notify_days_before, notify_email, notes)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(id, b.name, b.type || 'tablet', b.units, b.frequency || 'twice_daily', b.customPerDay || 2, b.costPerUnit || 0, b.startDate, b.timing || '', b.notifyDaysBefore || 3, b.notifyEmail || '', b.notes || '');
  const med = db.prepare('SELECT * FROM medicines WHERE id = ?').get(id);
  res.status(201).json(formatMed(med));
});

app.put('/api/medicines/:id', (req, res) => {
  const db = getDb();
  const b = req.body;
  db.prepare(`
    UPDATE medicines SET name=?, type=?, units=?, frequency=?, custom_per_day=?, cost_per_unit=?, start_date=?, timing=?, notify_days_before=?, notify_email=?, notes=?, updated_at=datetime('now')
    WHERE id=?
  `).run(b.name, b.type, b.units, b.frequency, b.customPerDay, b.costPerUnit, b.startDate, b.timing || '', b.notifyDaysBefore || 3, b.notifyEmail || '', b.notes || '', req.params.id);
  const med = db.prepare('SELECT * FROM medicines WHERE id = ?').get(req.params.id);
  res.json(formatMed(med));
});

app.delete('/api/medicines/:id', (req, res) => {
  const db = getDb();
  db.prepare('UPDATE medicines SET active = 0 WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

function formatMed(m) {
  return {
    id: m.id,
    name: m.name,
    type: m.type,
    units: m.units,
    frequency: m.frequency,
    customPerDay: m.custom_per_day,
    costPerUnit: m.cost_per_unit,
    startDate: m.start_date,
    timing: m.timing,
    notifyDaysBefore: m.notify_days_before,
    notifyEmail: m.notify_email,
    notes: m.notes,
    createdAt: m.created_at,
  };
}

// ──────────────────────────────────────────────────────────────────────────────
// APPOINTMENTS
// ──────────────────────────────────────────────────────────────────────────────
app.get('/api/appointments', (req, res) => {
  const db = getDb();
  const appts = db.prepare('SELECT * FROM appointments ORDER BY date ASC').all();
  const result = appts.map(a => {
    const tests = db.prepare('SELECT * FROM tests WHERE appointment_id = ?').all(a.id);
    return formatAppt(a, tests);
  });
  res.json(result);
});

app.post('/api/appointments', (req, res) => {
  const db = getDb();
  const id = genId();
  const b = req.body;
  const tx = db.transaction(() => {
    db.prepare('INSERT INTO appointments (id, doctor_name, date, cost, notes, notify_days_before) VALUES (?, ?, ?, ?, ?, ?)').run(
      id, b.doctorName, b.date, b.cost || 0, b.notes || '', b.notifyDaysBefore || 2
    );
    if (b.tests && b.tests.length > 0) {
      const ins = db.prepare('INSERT INTO tests (id, appointment_id, name, cost, days_before) VALUES (?, ?, ?, ?, ?)');
      b.tests.forEach(t => {
        ins.run(genId(), id, t.name, t.cost || 0, t.daysBefore || 3);
      });
    }
  });
  tx();
  const appt = db.prepare('SELECT * FROM appointments WHERE id = ?').get(id);
  const tests = db.prepare('SELECT * FROM tests WHERE appointment_id = ?').all(id);
  res.status(201).json(formatAppt(appt, tests));
});

app.put('/api/appointments/:id', (req, res) => {
  const db = getDb();
  const b = req.body;
  const tx = db.transaction(() => {
    db.prepare(`UPDATE appointments SET doctor_name=?, date=?, cost=?, notes=?, notify_days_before=?, updated_at=datetime('now') WHERE id=?`).run(
      b.doctorName, b.date, b.cost, b.notes || '', b.notifyDaysBefore || 2, req.params.id
    );
    db.prepare('DELETE FROM tests WHERE appointment_id = ?').run(req.params.id);
    if (b.tests && b.tests.length > 0) {
      const ins = db.prepare('INSERT INTO tests (id, appointment_id, name, cost, days_before) VALUES (?, ?, ?, ?, ?)');
      b.tests.forEach(t => {
        ins.run(genId(), req.params.id, t.name, t.cost || 0, t.daysBefore || 3);
      });
    }
  });
  tx();
  const appt = db.prepare('SELECT * FROM appointments WHERE id = ?').get(req.params.id);
  const tests = db.prepare('SELECT * FROM tests WHERE appointment_id = ?').all(req.params.id);
  res.json(formatAppt(appt, tests));
});

app.delete('/api/appointments/:id', (req, res) => {
  const db = getDb();
  db.prepare('DELETE FROM appointments WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

function formatAppt(a, tests) {
  return {
    id: a.id,
    doctorName: a.doctor_name,
    date: a.date,
    cost: a.cost,
    notes: a.notes,
    notifyDaysBefore: a.notify_days_before,
    tests: tests.map(t => ({ id: t.id, name: t.name, cost: t.cost, daysBefore: t.days_before })),
    createdAt: a.created_at,
  };
}

// ──────────────────────────────────────────────────────────────────────────────
// DASHBOARD / ALERTS
// ──────────────────────────────────────────────────────────────────────────────
const FREQUENCIES = {
  once_daily: 1, twice_daily: 2, thrice_daily: 3,
  once_weekly: 1 / 7, alternate_days: 0.5, custom: null,
};

function calcDaysRemaining(med) {
  const perDay = med.frequency === 'custom' ? med.custom_per_day : (FREQUENCIES[med.frequency] || 1);
  if (perDay <= 0) return 9999;
  const daysTotal = Math.floor(med.units / perDay);
  const start = new Date(med.start_date);
  const end = new Date(start);
  end.setDate(end.getDate() + daysTotal);
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  return Math.max(0, Math.ceil((end - now) / (1000 * 60 * 60 * 24)));
}

app.get('/api/dashboard', (req, res) => {
  const db = getDb();
  const medicines = db.prepare('SELECT * FROM medicines WHERE active = 1').all();
  const appointments = db.prepare('SELECT * FROM appointments ORDER BY date ASC').all();

  const now = new Date();
  now.setHours(0, 0, 0, 0);

  const alerts = [];
  const medsExpiringSoon = [];

  medicines.forEach(med => {
    const daysLeft = calcDaysRemaining(med);
    if (daysLeft <= med.notify_days_before) {
      const perDay = med.frequency === 'custom' ? med.custom_per_day : (FREQUENCIES[med.frequency] || 1);
      alerts.push({
        id: med.id,
        type: daysLeft <= 0 ? 'critical' : daysLeft <= 2 ? 'warning' : 'info',
        category: 'medicine',
        title: daysLeft <= 0 ? `${med.name} has EXPIRED!` : `${med.name} expiring in ${daysLeft} day(s)`,
        subtitle: `Refill cost (30-day): ₹${Math.round(med.cost_per_unit * perDay * 30)}`,
      });
    }
    if (daysLeft <= 7) {
      medsExpiringSoon.push({ ...formatMed(med), daysLeft });
    }
  });

  appointments.forEach(a => {
    const apptDate = new Date(a.date);
    const daysToAppt = Math.ceil((apptDate - now) / (1000 * 60 * 60 * 24));
    if (daysToAppt >= 0 && daysToAppt <= 7) {
      alerts.push({
        id: a.id,
        type: daysToAppt <= 1 ? 'critical' : 'info',
        category: 'appointment',
        title: `Appointment with ${a.doctor_name} in ${daysToAppt} day(s)`,
        subtitle: `Consultation: ₹${a.cost}`,
      });
    }
    const tests = db.prepare('SELECT * FROM tests WHERE appointment_id = ?').all(a.id);
    tests.forEach(t => {
      const testDate = new Date(apptDate);
      testDate.setDate(testDate.getDate() - t.days_before);
      const daysToTest = Math.ceil((testDate - now) / (1000 * 60 * 60 * 24));
      if (daysToTest >= 0 && daysToTest <= 5) {
        alerts.push({
          id: `${a.id}-${t.id}`,
          type: daysToTest <= 1 ? 'warning' : 'info',
          category: 'test',
          title: `Test "${t.name}" due in ${daysToTest} day(s) (before ${a.doctor_name})`,
          subtitle: `Test cost: ₹${t.cost}`,
        });
      }
    });
  });

  // Budget calculations
  const medicineMonthly = medicines.reduce((sum, med) => {
    const perDay = med.frequency === 'custom' ? med.custom_per_day : (FREQUENCIES[med.frequency] || 1);
    return sum + med.cost_per_unit * perDay * 30;
  }, 0);

  const upcomingAppts = appointments.filter(a => {
    const d = Math.ceil((new Date(a.date) - now) / (1000 * 60 * 60 * 24));
    return d >= 0 && d <= 30;
  });
  const apptCost = upcomingAppts.reduce((s, a) => s + a.cost, 0);
  const testCost = upcomingAppts.reduce((s, a) => {
    const tests = db.prepare('SELECT * FROM tests WHERE appointment_id = ?').all(a.id);
    return s + tests.reduce((ts, t) => ts + t.cost, 0);
  }, 0);

  const refillCost = medsExpiringSoon.reduce((sum, med) => {
    const perDay = med.frequency === 'custom' ? med.customPerDay : (FREQUENCIES[med.frequency] || 1);
    return sum + med.costPerUnit * perDay * 30;
  }, 0);

  res.json({
    alerts,
    summary: {
      activeMedicines: medicines.length,
      upcomingAppointments: upcomingAppts.length,
      medicineMonthly: Math.round(medicineMonthly),
      appointmentCost: Math.round(apptCost),
      testCost: Math.round(testCost),
      totalMonthly: Math.round(medicineMonthly + apptCost + testCost),
      medsExpiringSoon,
      refillCost: Math.round(refillCost),
    },
    medicines: medicines.map(formatMed),
  });
});

// ──────────────────────────────────────────────────────────────────────────────
// NOTIFICATION CRON (runs every day at 8 AM)
// ──────────────────────────────────────────────────────────────────────────────
cron.schedule('0 8 * * *', () => {
  console.log('[CRON] Running daily notification check...');
  try {
    const db = getDb();
    const emailSetting = db.prepare("SELECT value FROM settings WHERE key = 'notification_email'").get();
    if (!emailSetting || !emailSetting.value) return;

    const medicines = db.prepare('SELECT * FROM medicines WHERE active = 1').all();
    const expiring = medicines.filter(m => calcDaysRemaining(m) <= m.notify_days_before);

    if (expiring.length > 0) {
      const totalCost = expiring.reduce((sum, med) => {
        const perDay = med.frequency === 'custom' ? med.custom_per_day : (FREQUENCIES[med.frequency] || 1);
        return sum + med.cost_per_unit * perDay * 30;
      }, 0);

      const message = `🔔 MedTrack Alert: ${expiring.length} medicine(s) need to be refilled soon.\n\n` +
        expiring.map(m => `• ${m.name} — ${calcDaysRemaining(m)} days left`).join('\n') +
        `\n\nEstimated budget needed: ₹${Math.round(totalCost)}`;

      console.log('[CRON] Notification:\n', message);
      // If you configure SMTP, uncomment below:
      // sendEmail(emailSetting.value, 'MedTrack: Medicine Refill Alert', message);

      db.prepare('INSERT INTO notification_log (type, reference_id, message) VALUES (?, ?, ?)').run('medicine_expiry', 'cron', message);
    }
  } catch (err) {
    console.error('[CRON] Error:', err.message);
  }
});

// Optional: Email sender (configure SMTP in .env or settings)
// const nodemailer = require('nodemailer');
// async function sendEmail(to, subject, text) {
//   const transporter = nodemailer.createTransport({
//     host: process.env.SMTP_HOST || 'smtp.gmail.com',
//     port: 587,
//     auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
//   });
//   await transporter.sendMail({ from: process.env.SMTP_USER, to, subject, text });
// }

// ──────────────────────────────────────────────────────────────────────────────
// SPA FALLBACK
// ──────────────────────────────────────────────────────────────────────────────
if (process.env.NODE_ENV === 'production') {
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'client', 'dist', 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`\n  🏥 MedTrack server running at http://localhost:${PORT}\n`);
});
