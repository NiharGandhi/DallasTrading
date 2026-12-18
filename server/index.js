const { mailLimit, validateMail, escapeHtml } = require('./mail-guard');
const { contactRecipient } = require('./contact-routing');
const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { Resend } = require('resend');
const rateLimit = require('express-rate-limit');

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Initialize Resend
const resend = new Resend(process.env.RESEND_API_KEY);

// CORS — restrict to production origin (and localhost for dev)
const allowedOrigins = [
  'https://www.dallastrading.net',
  'https://dallastrading.net',
  ...(process.env.NODE_ENV === 'development' ? ['http://localhost:3000'] : []),
];
app.disable('x-powered-by');
if (process.env.TRUST_LOCAL_PROXY === 'true') app.set('trust proxy', 'loopback');
app.use((req, res, next) => {
  if (req.headers.origin && !allowedOrigins.includes(req.headers.origin)) {
    return res.status(403).json({ error: 'Origin not allowed.' });
  }
  next();
});
app.use(cors({ origin: allowedOrigins }));
app.use(express.json({ limit: '32kb' }));

// Limit catalogue ranking separately from locally answered chat.
const geminiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 8,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests. Please try again later.' },
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Email service is running' });
});

// Send user registration email
app.post('/api/send-user-registration', mailLimit, validateMail('registration'), async (req, res) => {
  try {
    const { userName, userEmail, userCountry } = req.body;

    if (!userName || !userEmail || !userCountry) {
      return res.status(400).json({
        error: 'Missing required fields: userName, userEmail, userCountry'
      });
    }

    // Determine office email based on country
    let officeEmail = process.env.DALLAS_DUBAI_EMAIL || 'info@dallastrading.net';
    let officeLocation = 'Dubai';

    if (userCountry === 'Oman') {
      officeEmail = process.env.DALLAS_OMAN_EMAIL || 'vijay@dallastrading.net';
      officeLocation = 'Oman';
    } else if (userCountry === 'Saudi Arabia' || userCountry === 'Saudi Arabia (through an associated company)') {
      officeEmail = process.env.DALLAS_SAUDI_EMAIL || 'jay@pesgulf.com';
      officeLocation = 'Saudi Arabia';
    } else if (userCountry === 'Bahrain') {
      officeEmail = process.env.DALLAS_DUBAI_EMAIL || 'info@dallastrading.net';
      officeLocation = 'Bahrain';
    }

    const { error } = await resend.emails.send({
      from: process.env.RESEND_FROM_EMAIL || 'Dallas Chatbot <onboarding@resend.dev>',
      to: [officeEmail],
      subject: 'New Chatbot User Registration',
      html: `
        <h2>New User Registration on Dallas Chatbot</h2>
        <p>A new user has registered on the Dallas Group chatbot:</p>

        <table style="border-collapse: collapse; margin: 20px 0;">
          <tr>
            <td style="padding: 8px; border: 1px solid #ddd; font-weight: bold;">Name:</td>
            <td style="padding: 8px; border: 1px solid #ddd;">${escapeHtml(userName)}</td>
          </tr>
          <tr>
            <td style="padding: 8px; border: 1px solid #ddd; font-weight: bold;">Email:</td>
            <td style="padding: 8px; border: 1px solid #ddd;">${escapeHtml(userEmail)}</td>
          </tr>
          <tr>
            <td style="padding: 8px; border: 1px solid #ddd; font-weight: bold;">Country:</td>
            <td style="padding: 8px; border: 1px solid #ddd;">${escapeHtml(userCountry)}</td>
          </tr>
          <tr>
            <td style="padding: 8px; border: 1px solid #ddd; font-weight: bold;">Office:</td>
            <td style="padding: 8px; border: 1px solid #ddd;">${escapeHtml(officeLocation)}</td>
          </tr>
          <tr>
            <td style="padding: 8px; border: 1px solid #ddd; font-weight: bold;">Timestamp:</td>
            <td style="padding: 8px; border: 1px solid #ddd;">${escapeHtml(new Date().toLocaleString())}</td>
          </tr>
        </table>

        <p style="color: #666; font-size: 12px;">This is an automated notification from the Dallas Group website chatbot.</p>
      `,
    });

    if (error) {
      console.error('Mail provider rejected submission');
      return res.status(502).json({ error: 'Failed to send email' });
    }

    res.json({ success: true });
  } catch (error) {
    console.error('Mail delivery failed');
    res.status(500).json({ error: 'Failed to send email' });
  }
});

// Send product inquiry email
app.post('/api/send-inquiry', mailLimit, validateMail('inquiry'), async (req, res) => {
  try {
    const { userName, userEmail, userCountry, inquiryPhone, inquiryMessage, companyName, companyLocation } = req.body;

    if (!userName || !userEmail || !userCountry || !inquiryMessage) {
      return res.status(400).json({
        error: 'Missing required fields: userName, userEmail, userCountry, inquiryMessage'
      });
    }

    // Determine office email based on country
    let officeEmail = process.env.DALLAS_DUBAI_EMAIL || 'info@dallastrading.net';
    let officeLocation = 'Dubai';

    if (userCountry === 'Oman') {
      officeEmail = process.env.DALLAS_OMAN_EMAIL || 'vijay@dallastrading.net';
      officeLocation = 'Oman';
    } else if (userCountry === 'Saudi Arabia' || userCountry === 'Saudi Arabia (through an associated company)') {
      officeEmail = process.env.DALLAS_SAUDI_EMAIL || 'jay@pesgulf.com';
      officeLocation = 'Saudi Arabia';
    } else if (userCountry === 'Bahrain') {
      officeEmail = process.env.DALLAS_DUBAI_EMAIL || 'info@dallastrading.net';
      officeLocation = 'Bahrain';
    }

    const { error } = await resend.emails.send({
      from: process.env.RESEND_FROM_EMAIL || 'Dallas Chatbot <onboarding@resend.dev>',
      to: [officeEmail],
      replyTo: userEmail,
      subject: `Product Inquiry from ${userName} - ${userCountry}`,
      html: `
        <h2>New Product Inquiry from Dallas Chatbot</h2>
        <p>A customer has submitted an inquiry through the chatbot:</p>

        <table style="border-collapse: collapse; margin: 20px 0;">
          <tr>
            <td style="padding: 8px; border: 1px solid #ddd; font-weight: bold;">Name:</td>
            <td style="padding: 8px; border: 1px solid #ddd;">${escapeHtml(userName)}</td>
          </tr>
          <tr>
            <td style="padding: 8px; border: 1px solid #ddd; font-weight: bold;">Email:</td>
            <td style="padding: 8px; border: 1px solid #ddd;">${escapeHtml(userEmail)}</td>
          </tr>
          <tr>
            <td style="padding: 8px; border: 1px solid #ddd; font-weight: bold;">Phone:</td>
            <td style="padding: 8px; border: 1px solid #ddd;">${escapeHtml(inquiryPhone || 'Not provided')}</td>
          </tr>
          ${companyName ? `
          <tr>
            <td style="padding: 8px; border: 1px solid #ddd; font-weight: bold;">Company Name:</td>
            <td style="padding: 8px; border: 1px solid #ddd;">${escapeHtml(companyName)}</td>
          </tr>
          ` : ''}
          ${companyLocation ? `
          <tr>
            <td style="padding: 8px; border: 1px solid #ddd; font-weight: bold;">Company Location:</td>
            <td style="padding: 8px; border: 1px solid #ddd;">${escapeHtml(companyLocation)}</td>
          </tr>
          ` : ''}
          <tr>
            <td style="padding: 8px; border: 1px solid #ddd; font-weight: bold;">Region/Branch Inquiring About:</td>
            <td style="padding: 8px; border: 1px solid #ddd;">${escapeHtml(userCountry)}</td>
          </tr>
          <tr>
            <td style="padding: 8px; border: 1px solid #ddd; font-weight: bold;">Office:</td>
            <td style="padding: 8px; border: 1px solid #ddd;">${escapeHtml(officeLocation)}</td>
          </tr>
          <tr>
            <td style="padding: 8px; border: 1px solid #ddd; font-weight: bold;">Timestamp:</td>
            <td style="padding: 8px; border: 1px solid #ddd;">${escapeHtml(new Date().toLocaleString())}</td>
          </tr>
        </table>

        <h3>Inquiry Details:</h3>
        <div style="background-color: #f5f5f5; padding: 15px; border-left: 4px solid #0066cc; margin: 20px 0;">
          ${escapeHtml(inquiryMessage).replace(/\n/g, '<br>')}
        </div>

        <p style="color: #666; font-size: 12px;">
          This is an automated notification from the Dallas Group website chatbot.<br>
          You can reply directly to this email to respond to ${escapeHtml(userName)}.
        </p>
      `,
    });

    if (error) {
      console.error('Mail provider rejected submission');
      return res.status(502).json({ error: 'Failed to send email' });
    }

    res.json({ success: true });
  } catch (error) {
    console.error('Mail delivery failed');
    res.status(500).json({ error: 'Failed to send email' });
  }
});

// Send contact form email
app.post('/api/send-contact-form', mailLimit, validateMail('contact'), async (req, res) => {
  try {
    const { name, email, phone, message, country, companyName, companyLocation } = req.body;

    if (!name || !email || !message) {
      return res.status(400).json({
        error: 'Missing required fields: name, email, message'
      });
    }

    const officeEmail = contactRecipient(req.body.enquiryTeam, country);
    if (!officeEmail) return res.status(400).json({ error: 'Unknown enquiry team' });

    const { error } = await resend.emails.send({
      from: process.env.RESEND_FROM_EMAIL || 'Dallas Contact Form <onboarding@resend.dev>',
      to: [officeEmail],
      replyTo: email,
      subject: `Contact Form Submission from ${name}`,
      html: `
        <h2>New Contact Form Submission</h2>
        <p>A visitor has submitted the contact form on the Dallas Group website:</p>

        <table style="border-collapse: collapse; margin: 20px 0;">
          <tr>
            <td style="padding: 8px; border: 1px solid #ddd; font-weight: bold;">Name:</td>
            <td style="padding: 8px; border: 1px solid #ddd;">${escapeHtml(name)}</td>
          </tr>
          <tr>
            <td style="padding: 8px; border: 1px solid #ddd; font-weight: bold;">Email:</td>
            <td style="padding: 8px; border: 1px solid #ddd;">${escapeHtml(email)}</td>
          </tr>
          ${phone ? `
          <tr>
            <td style="padding: 8px; border: 1px solid #ddd; font-weight: bold;">Phone:</td>
            <td style="padding: 8px; border: 1px solid #ddd;">${escapeHtml(phone)}</td>
          </tr>
          ` : ''}
          ${companyName ? `
          <tr>
            <td style="padding: 8px; border: 1px solid #ddd; font-weight: bold;">Company Name:</td>
            <td style="padding: 8px; border: 1px solid #ddd;">${escapeHtml(companyName)}</td>
          </tr>
          ` : ''}
          ${companyLocation ? `
          <tr>
            <td style="padding: 8px; border: 1px solid #ddd; font-weight: bold;">Company Location:</td>
            <td style="padding: 8px; border: 1px solid #ddd;">${escapeHtml(companyLocation)}</td>
          </tr>
          ` : ''}
          ${country ? `
          <tr>
            <td style="padding: 8px; border: 1px solid #ddd; font-weight: bold;">Region/Branch Inquiring About:</td>
            <td style="padding: 8px; border: 1px solid #ddd;">${escapeHtml(country)}</td>
          </tr>
          ` : ''}
          <tr>
            <td style="padding: 8px; border: 1px solid #ddd; font-weight: bold;">Timestamp:</td>
            <td style="padding: 8px; border: 1px solid #ddd;">${escapeHtml(new Date().toLocaleString())}</td>
          </tr>
        </table>

        <h3>Message:</h3>
        <div style="background-color: #f5f5f5; padding: 15px; border-left: 4px solid #0066cc; margin: 20px 0;">
          ${escapeHtml(message).replace(/\n/g, '<br>')}
        </div>

        <p style="color: #666; font-size: 12px;">
          This is an automated notification from the Dallas Group contact form.<br>
          You can reply directly to this email to respond to ${escapeHtml(name)}.
        </p>
      `,
    });

    if (error) {
      console.error('Mail provider rejected submission');
      return res.status(502).json({ error: 'Failed to send email' });
    }

    res.json({ success: true });
  } catch (error) {
    console.error('Mail delivery failed');
    res.status(500).json({ error: 'Failed to send email' });
  }
});

const rankProduct = require('./catalogue-ranker').createRanker();
app.post('/api/gemini', geminiLimiter, async (req, res) => {
  const { query, question } = req.body || {};
  if (typeof question === 'string' && question.length <= 160 && Object.keys(req.body).length === 1) {
    return res.json({ intent: await rankProduct.classify(question) });
  }
  if (typeof query !== 'string' || Object.keys(req.body).length !== 1 || !/^[a-z0-9 ]{3,96}$/.test(query)) {
    return res.status(400).json({ error: 'Invalid chat request.' });
  }
  return res.json({ slug: await rankProduct(query) });
});

app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);
  const status = [400,413,415].includes(error.status) ? error.status : 500;
  res.status(status).json({ error: status === 500 ? 'Request failed.' : 'Invalid request.' });
});

module.exports = app;
const host = process.env.DALLAS_LOOPBACK_ONLY === 'true' ? '127.0.0.1' : undefined;
if (require.main === module) app.listen(PORT, host, () => {
  console.log(`✉️  Email service running on http://localhost:${PORT}`);
  console.log(`📧 Resend API Key configured: ${!!process.env.RESEND_API_KEY}`);
});
