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

Keep the current SSH session open. Verify a second key-authenticated sudo session and provider console access before changing SSH. Check sshd -t and effective settings before reloading. Review service ownership before restricting environment permissions. Keep Strapi available until API, uploads, proxy configuration and scheduled jobs have been checked for legacy dependencies.
