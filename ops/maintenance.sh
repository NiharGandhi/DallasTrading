#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
dir=/var/www/dallas-maintenance
site=/etc/nginx/sites-available/DallasTrading
case ${1:-} in
  off) rm -f "$dir/enabled"; exit ;;
  on) ;;
  *) echo 'Usage: bash ops/maintenance.sh on|off'; exit 2 ;;
esac
nginx -t
install -d -m 755 "$dir"
python3 - <<'PY'
from pathlib import Path
import base64
logo = base64.b64encode(Path('../public/Dallas_logo.png').read_bytes()).decode()
out = Path('/var/www/dallas-maintenance/__dallas_maintenance.html')
out.write_text(Path('maintenance.html').read_text().replace('LOGO_DATA', logo))
out.chmod(0o644)
PY
snippet=/etc/nginx/snippets/dallas-maintenance.conf
backup=$(mktemp -d /root/dallas-before-maintenance.XXXXXXXX)
cp -a /etc/nginx "$backup/"
echo "Configuration backup $backup"
rollback() {
  cp -a "$backup/nginx/sites-available/DallasTrading" "$site"
  if [[ -f "$backup/nginx/snippets/dallas-maintenance.conf" ]]; then
    cp -a "$backup/nginx/snippets/dallas-maintenance.conf" "$snippet"
  fi
  nginx -t && systemctl reload nginx
}
trap rollback ERR
install -m 644 maintenance.conf "$snippet"
python3 - "$site" <<'PY'
from pathlib import Path
import sys
path = Path(sys.argv[1])
s = path.read_text()
include = 'include /etc/nginx/snippets/dallas-maintenance.conf;'
for host in ('www', 'cms'):
    target = f'server_name {host}.dallastrading.net;\n    include /etc/nginx/snippets/dallas-security.conf;'
    if s.count(target) != 1:
        sys.exit('Unexpected HTTPS configuration for ' + host)
    if target + '\n    ' + include not in s:
        s = s.replace(target, target + '\n    ' + include)
if s.count(include) != 2:
    sys.exit('Unexpected maintenance includes')
path.write_text(s)
PY
nginx -t
systemctl reload nginx
trap - ERR
touch "$dir/enabled"
echo 'Maintenance enabled. Run bash ops/maintenance.sh off to reopen.'
