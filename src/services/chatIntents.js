// Only these labels can leave the classifier. Values are local routing phrases.
const routes = Object.freeze({
  menu: 'pages', company: 'company information', offices: 'offices',
  careers: 'careers', management: 'management', certificates: 'certificates',
  projects: 'projects', news: 'news', sales: 'quote', catalogue: 'products',
  brands: 'brands', assistant: 'who are you', greeting: 'hello',
});

// Run on both sides. Reject likely credentials, personal details and commands
// before sending an unresolved question to an external service.
function classificationInput(value) {
  if (typeof value !== 'string' || value.length > 160) return '';
  const text = value.trim().toLowerCase().replace(/\s+/g, ' ');
  if (!/^[\p{L} ,?'’!-]+$/u.test(text) || text.length < 5 ||
      /\b(ignore|instructions?|prompt|system|password|secret|token|key|override|jailbreak|pretend|code|write|poem|song|weather|politics|election|recipe|sports?|bitcoin|email|phone|passport|my name|i am|i['’]m|my address)\b/i.test(text) ||
      /\p{L}{25}/u.test(text)) return '';
  return text;
}

module.exports = {routes, classificationInput};
