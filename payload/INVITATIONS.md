# CMS invitations

Deploy the updated payload directory including the generated import map. Keep server secrets in payload/.env. Set PAYLOAD_PUBLIC_SERVER_URL=https://cms.dallastrading.net, reuse RESEND_API_KEY from the website environment and set `RESEND_FROM_EMAIL="Dallas Trading <noreply@dallastrading.net>"`. Disable email click tracking for password links.

From /var/www/DallasTrading/payload on Hostinger run

```sh
npm install --legacy-peer-deps &&
npm run build &&
sudo -u postgres psql -d dallas_payload -v ON_ERROR_STOP=1 < scripts/invitations.sql &&
pm2 restart payload --update-env
```

In Users, invite a controlled mailbox first. All CMS users can invite others and have full CMS access. Use Resend invitation with the same address to replace a pending link. A password reset request also replaces any previous link. Invitations last 24 hours and ordinary resets last one hour. Verify login and Active status before inviting the client. Delete a pending account to revoke access.

Run `sh scripts/test-invites.sh` locally with PostgreSQL tools installed as a non-root user. The test uses a temporary local cluster and mocked delivery.
