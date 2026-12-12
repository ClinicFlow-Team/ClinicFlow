const nodemailer = require('nodemailer');

let transporter;

function getTransporter() {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_APP_PASSWORD) {
    return null;
  }
  if (!transporter) {
    transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_APP_PASSWORD.replace(/\s/g, ''),
      },
    });
  }
  return transporter;
}

async function sendAppointmentReminder(booking) {
  const mailer = getTransporter();
  if (!mailer) {
    throw new Error('Email is not configured.');
  }

  const formattedDate = new Intl.DateTimeFormat('ar-EG', {
    timeZone: 'Africa/Cairo',
    dateStyle: 'full',
  }).format(booking.startsAt);

  const formattedTime = new Intl.DateTimeFormat('ar-EG', {
    timeZone: 'Africa/Cairo',
    hour: '2-digit',
    minute: '2-digit',
  }).format(booking.startsAt);

  await mailer.sendMail({
    from: `"${process.env.EMAIL_FROM_NAME || 'ClinicFlow'}" <${process.env.EMAIL_USER}>`,
    to: booking.patientEmail,
    subject: 'تذكير بموعدك في عيادة ClinicFlow',
    html: `
      <div dir="rtl" style="font-family:Arial,sans-serif;line-height:1.9;color:#173B63">
        <h2>مرحباً ${escapeHtml(booking.patientName)}</h2>
        <p>نذكرك أن موعدك في عيادة ClinicFlow سيكون بعد 90 دقيقة.</p>
        <p><strong>الطبيب:</strong> ${escapeHtml(booking.doctor.name)}</p>
        <p><strong>التاريخ:</strong> ${escapeHtml(formattedDate)}</p>
        <p><strong>الوقت:</strong> ${escapeHtml(formattedTime)}</p>
        <p>نتمنى لك دوام الصحة والعافية.</p>
        <hr /><small>ClinicFlow Healthcare Platform</small>
      </div>
    `,
  });
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[character]));
}

module.exports = { sendAppointmentReminder };
