#!/bin/bash
# Read-only. Never dump environment values, keys, or full Nginx configuration.
set -eu
cd /var/www/DallasTrading
printf '\nServices and listeners\n'
pm2 jlist | node -e 'let s="";process.stdin.on("data",c=>s+=c).on("end",()=>{for(const p of JSON.parse(s)){const e=p.pm2_env;console.log(p.name,e.status,e.pm_cwd,e.pm_exec_path,"loopback args:",(e.args||[]).includes("127.0.0.1"))}})'
ss -lntp | grep -E ':(22|80|443|1337|3001|3002|5432)\b' || true
ufw status verbose
printf '\nProxy and TLS settings\n'
nginx -t
nginx -T 2>/dev/null | grep -E '^[[:space:]]*(server_name |ssl_protocols |proxy_pass https?://(localhost|127\.0\.0\.1):[0-9]+;|proxy_set_header X-Forwarded-For |add_header (Strict-Transport-Security|X-Content-Type-Options|Referrer-Policy) )' || true
for host in dallastrading.net www.dallastrading.net cms.dallastrading.net; do
  echo "$host"
  curl -fsSI --max-time 10 "https://$host/" | grep -Ei '^(HTTP/|strict-transport-security:|referrer-policy:|x-content-type-options:)' || true
  timeout 10 openssl s_client -connect "$host:443" -servername "$host" </dev/null 2>/dev/null | openssl x509 -noout -dates || true
done
printf '\nSSH defaults and file permissions\n'
sshd -T | grep -E '^(permitrootlogin|passwordauthentication|pubkeyauthentication|kbdinteractiveauthentication|port) '
for f in .env* payload/.env* strapi/.env* /root/.ssh/authorized_keys /root/.pm2/dump.pm2; do
  [[ -f "$f" ]] && stat -c '%a %U:%G %n' "$f"
done
printf '\nBackup sizing\n'
du -sh payload/media
runuser -u postgres -- psql -X -d dallas_payload -Atc 'SELECT pg_size_pretty(pg_database_size(current_database()))'
df -h /var/backups
command -v pg_dump pg_restore runuser sha256sum
