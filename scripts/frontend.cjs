// Resolve the CMS origin before CRA substitutes variables in public/index.html.
const action = process.argv[2];
if (!['build', 'start'].includes(action)) throw new Error('Expected build or start');
process.env.NODE_ENV = action === 'build' ? 'production' : 'development';
require('react-scripts/config/env');
process.env.REACT_APP_CMS_URL ||= process.env.REACT_APP_STRAPI_URL || 'http://localhost:3002';
require('react-scripts/scripts/' + action);
