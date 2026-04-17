require('dotenv').config();
const express = require('express');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const nodemailer = require('nodemailer');
const validator = require('validator');
const path = require('path');

const app = express();

// Middleware
app.use(helmet());
app.use(express.json({ limit: '10kb' }));
app.use(express.static('public'));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // limit each IP to 10 requests per windowMs
  message: 'För många förfrågningar från denna IP, vänligen försök igen senare.'
});

app.use('/api/contact', limiter);

// Email transporter
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  }
});

// Validation function
function validateContactForm(data) {
  const errors = {};

  if (!data.name || !data.name.trim()) {
    errors.name = 'Namn är obligatoriskt.';
  }
  if (!data.email || !validator.isEmail(data.email)) {
    errors.email = 'Ogiltig e-postadress.';
  }
  if (!data.phone || !validator.isMobilePhone(data.phone, ['sv-SE'])) {
    errors.phone = 'Ogiltigt telefonnummer.';
  }
  if (!data.style || !data.style.trim()) {
    errors.style = 'Tatuering stil är obligatorisk.';
  }
  if (!data.message || !data.message.trim()) {
    errors.message = 'Meddelande är obligatoriskt.';
  }

  return errors;
}

// API endpoint
app.post('/api/contact', (req, res) => {
  const { name, email, phone, style, message } = req.body;

  // Validate
  const errors = validateContactForm({ name, email, phone, style, message });
  if (Object.keys(errors).length > 0) {
    return res.status(400).json({ success: false, errors });
  }

  // Sanitize input
  const sanitized = {
    name: validator.escape(name.trim()),
    email: validator.escape(email.trim()),
    phone: validator.escape(phone.trim()),
    style: validator.escape(style.trim()),
    message: validator.escape(message.trim())
  };

  // Send email
  const mailOptions = {
    from: process.env.SMTP_USER,
    to: process.env.CONTACT_EMAIL,
    subject: `Ny bokning från ${sanitized.name}`,
    html: `
      <h2>Ny bokning från tatueringssidan</h2>
      <p><strong>Namn:</strong> ${sanitized.name}</p>
      <p><strong>E-post:</strong> ${sanitized.email}</p>
      <p><strong>Telefon:</strong> ${sanitized.phone}</p>
      <p><strong>Stil:</strong> ${sanitized.style}</p>
      <p><strong>Meddelande:</strong></p>
      <p>${sanitized.message.replace(/\n/g, '<br>')}</p>
    `
  };

  transporter.sendMail(mailOptions, (error, info) => {
    if (error) {
      console.error('Email error:', error);
      return res.status(500).json({
        success: false,
        message: 'Ett fel uppstod när e-posten skulle skickas.'
      });
    }
    res.json({
      success: true,
      message: 'Tack! Vi återkommer inom 24 timmar.'
    });
  });
});

// Fallback for SPA
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Start server - listen on all interfaces so phone can access it
const PORT = process.env.PORT || 3000;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`✅ Server running on port ${PORT}`);
  console.log(`📱 Access from phone: http://<your-local-ip>:${PORT}`);
  console.log(`💻 Access from this computer: http://localhost:${PORT}`);
});
