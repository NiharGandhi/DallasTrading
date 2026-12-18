# Dallas VPS operations

Run `sudo bash ops/preflight.sh` from the repository first. Review the listener addresses, PM2 commands, SSH login defaults and available storage. Redact unrelated hostnames before sharing. Do not paste full environment or PM2 dumps.

## Backups

Allow space for 15 complete snapshots plus database growth. Run `sudo bash ops/install-backup.sh` once after review. It performs an initial run before enabling the daily 02:30 UTC timer. Check `systemctl list-timers dallas-backup.timer` and `journalctl -u dallas-backup.service`. A failed run leaves the previous successful copies in place. Reinstall after changing these scripts. To stop scheduling, run `systemctl disable --now dallas-backup.timer`.

Snapshots contain the dallas_payload database, payload/media and current commit ID. The database and files are captured sequentially. Avoid removing or replacing files during backup. The latest 14 successful snapshots are kept on the VPS. They contain sensitive user data. Arrange encrypted off-site copies and store deployment secrets separately. Legacy Strapi, server configuration and environment files are outside the backup.

To rehearse recovery, use an isolated machine with the required PostgreSQL extensions and a private empty directory. Run as a non-root database owner with create database permission. Set SNAPSHOT to a readable absolute path on that machine.

```bash
set -eu
umask 077
(cd "$SNAPSHOT" && sha256sum -c SHA256SUMS)
createdb dallas_restore_check
pg_restore --exit-on-error --no-owner --no-acl -d dallas_restore_check "$SNAPSHOT/database.dump"
tar -xzf "$SNAPSHOT/media.tar.gz"
psql -X -d dallas_restore_check -c 'SELECT count(*) FROM products'
```

Verify page counts, user roles and media references. A production recovery also needs the application database role and grants. Never restore over the running database during a rehearsal.

## Staged hardening

Confirm no external clients connect directly to the app ports. Change the Nginx upstream hosts for ports 3001 and 3002 from localhost to 127.0.0.1 before binding the apps. Back up the active vhosts, test with nginx -t, reload and check both public sites. Review existing header inheritance before including headers.conf. Check response headers on actual pages and API routes after reload.

For the Node backend, use DALLAS_LOOPBACK_ONLY=true with PM2 restart --update-env. For a Payload service launched by npm use npm run start:local. For a direct Next process add --hostname 127.0.0.1 to its existing start arguments. Preserve the PM2 working directory, environment and interpreter. Verify listeners with ss and test through Nginx before pm2 save. Roll back using the original command and DALLAS_LOOPBACK_ONLY=false.

Keep the current SSH session open. Verify a second key-authenticated sudo session and provider console access before changing SSH. Check sshd -t and effective settings before reloading. Review service ownership before restricting environment permissions. Build with REACT_APP_CMS_URL=https://cms.dallastrading.net npm run build. Older environments can still use REACT_APP_STRAPI_URL. Before pulling the removal commit on a legacy host, archive the entire strapi directory outside the checkout and verify API, uploads, proxy and scheduled job dependencies. Keep the legacy database intact.

### Browser policy rollout

Keep headers.conf as the shared HTTPS snippet, including the enforced frame-ancestors rule.
Use csp-report-only.conf for observation on the public website before enforcement.
For enforcement, include website-csp.conf alongside headers.conf in the www HTTPS server
and any nested locations that define their own add_header directives. Never put the
website script policy in the shared snippet. Remove the previous report-only line from
the shared snippet after backing it up. Test nginx -t before reloading.

For /admin, the production Next.js proxy generates a new nonce on each request.
Preserve its Content-Security-Policy response header alongside Nginx's framing policy.
Do not cache admin HTML. After building and starting Payload locally, run
`node payload/scripts/test-csp.mjs 3002` from the repository root. Recheck the
Payload theme initializer hash after dependency updates. Inspect changed script
contents before approving a new hash.

Before rollout, test authenticated page and product editing, embedded previews,
media uploads and saving a test draft. Check browser violations on both origins.
For rollback, restore the previous Nginx snippets and site config, verify and reload,
then restore the previous CMS build and restart dallas-payload if needed.

### Homepage preload hints

Use Node 20+ at /usr/bin/node. Create a dedicated system account with
`useradd --system --no-create-home --shell /usr/sbin/nologin dallas-home`
if absent. Grant it traversal to the project, read access to the two scripts
and index.html, and write access to each new build directory with
`chown dallas-home "$BUILD_DIR/build"` and `chmod 755 "$BUILD_DIR/build"`.
Keep the source and service files root-owned. On each deployment, generate
the first entry with `node scripts/refresh-home.cjs "$BUILD_DIR/build"`
before switching directories. Stop the timer and service during the swap.

Copy ops/dallas-home.{service,timer} to /etc/systemd/system/, run
`systemctl daemon-reload`, then after the swap run
`systemctl start dallas-home.service && systemctl enable --now dallas-home.timer`.
Review journalctl -u dallas-home.service for failures. A failed refresh leaves
the previous hints intact. Page content always comes from the normal API.

Back up the www HTTPS vhost. Install ops/home-map.conf in /etc/nginx/conf.d/
within the http context. Copy ops/home-entry.conf to /etc/nginx/snippets/
and replace the matching SPA location's standard try_files line with
`include /etc/nginx/snippets/home-entry.conf;`. Preserve any custom routing,
security headers and maintenance rules. Ensure HTML is revalidated.
Run `nginx -t && systemctl reload nginx`. Compare / and /home against
build/home-entry.html, and /?preview=true and /about against build/index.html.
Check the API and CMS as usual. To roll back, disable the timer, stop the
service, restore the vhost, test and reload Nginx, then restore the prior build.
