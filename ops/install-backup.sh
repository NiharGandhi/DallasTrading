#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
install -d -m 0700 /var/backups/dallas-trading
install -m 0700 backup.sh /usr/local/sbin/dallas-backup
install -m 0644 dallas-backup.service dallas-backup.timer /etc/systemd/system/
systemctl daemon-reload
systemctl start dallas-backup.service
systemctl enable --now dallas-backup.timer
journalctl -u dallas-backup.service -n 12 --no-pager
systemctl list-timers dallas-backup.timer
