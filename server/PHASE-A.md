# Public API deployment

Install the updated root dependencies with npm ci --legacy-peer-deps and rebuild both the website and Payload. Restart the API and Payload in production mode. No schema migration is needed.

The three email routes share 10 attempts per client IP per 15 minutes per Node process. The counter resets on restart. Malformed form submissions count too. If running multiple workers, enforce a shared limit at the edge as well.

By default Express uses the direct connection address. For a single Nginx reverse proxy on the same host, check that it connects over loopback and overwrites X-Forwarded-For with the verified client address. Only then set TRUST_LOCAL_PROXY=true for the API and restart with the updated environment. Otherwise users behind that proxy may share a single quota. Check with two independent clients and compare the RateLimit-Remaining headers. Never enable blanket proxy trust.

Production browser origins are https://dallastrading.net and https://www.dallastrading.net. Local development uses NODE_ENV=development. Requests without Origin still work for server clients. CORS does not authenticate requests.

New media uploads support JPEG, PNG, WebP, GIF and PDF up to 10 MB. Convert SVGs before importing new assets. Existing files are unchanged. Rich text removes inline styles and unsupported elements at display time. Check custom formatting before saving older pages in Puck.
