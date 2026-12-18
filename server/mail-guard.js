const rateLimit = require('express-rate-limit');

const common = { companyName: 160, companyLocation: 200 };
const registration = { userName: 120, userEmail: 254, userCountry: 100 };
const schemas = {
  registration,
  inquiry: { ...registration, ...common, inquiryPhone: 40, inquiryMessage: 5000 },
  contact: { ...common, name: 120, email: 254, phone: 40, message: 5000, country: 100, enquiryTeam: 32 },
};

const mailLimit = rateLimit({
  windowMs: 15 * 60 * 1000, max: 10, standardHeaders: true, legacyHeaders: false,
  message: { error: 'Too many submissions. Please try again later.' },
});

function validateMail(type) {
  return (req, res, next) => {
    const invalid = () => res.status(400).json({ error: 'Please check your form details.' });
    const fields = schemas[type];
    if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) return invalid();
    const clean = {};
    for (const [key, raw] of Object.entries(req.body)) {
      if (!Object.hasOwn(fields,key) || typeof raw !== 'string' || raw.length > fields[key]) return invalid();
      const multiline = key === 'message' || key === 'inquiryMessage';
      if (/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/.test(raw) || (!multiline && /[\r\n]/.test(raw))) return invalid();
      clean[key] = raw.trim();
    }
    const email = type === 'contact' ? clean.email : clean.userEmail;
    if (!email || !/^[a-z0-9._%+'-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(email)) return invalid();
    req.body = clean;
    next();
  };
}

const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
function escapeHtml(text) {
  return text.replace(/[&<>"']/g, c => entities[c]);
}

module.exports = { mailLimit, validateMail, escapeHtml };
