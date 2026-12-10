#!/usr/bin/env bash
#
# Runs ON the server (Ubuntu 24.04, EC2 or Lightsail), as root, once — and again safely.
# scripts/aws/deploy.sh setup copies it there with the Caddyfile and runs it.
#
#   Java 21 (the API), Caddy (HTTPS, the two static sites, the proxy to the API),
#   a 2 GB swap file, the API as two systemd services (prod, dev), PostgreSQL 18
#   (their databases, dumped nightly), and DB-IP's country database refreshed every month (common/geo/GeoIp).
#
set -euo pipefail
export DEBIAN_FRONTEND=noninteractive

# ---- swap: Java and Caddy on 1 GB --------------------------------------------
if ! swapon --show | grep -q /swapfile; then
  fallocate -l 2G /swapfile && chmod 600 /swapfile && mkswap /swapfile >/dev/null && swapon /swapfile
  grep -q '^/swapfile' /etc/fstab || echo '/swapfile none swap sw 0 0' >> /etc/fstab
  sysctl -qw vm.swappiness=10 && echo 'vm.swappiness=10' > /etc/sysctl.d/99-swappiness.conf
fi

# ---- packages -----------------------------------------------------------------
if ! command -v caddy >/dev/null; then
  apt-get update -qq
  apt-get install -y -qq debian-keyring debian-archive-keyring apt-transport-https curl gnupg >/dev/null
  curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/gpg.key' | gpg --dearmor -o /usr/share/keyrings/caddy-stable-archive-keyring.gpg
  curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/debian.deb.txt' > /etc/apt/sources.list.d/caddy-stable.list
fi
# PostgreSQL 18 (the version Neon ran) from the project's own repository; Ubuntu 24.04 ships 16.
if [ ! -f /etc/apt/sources.list.d/pgdg.list ] && [ ! -f /etc/apt/sources.list.d/pgdg.sources ]; then
  apt-get update -qq
  apt-get install -y -qq postgresql-common >/dev/null
  /usr/share/postgresql-common/pgdg/apt.postgresql.org.sh -y >/dev/null
fi
apt-get update -qq
apt-get install -y -qq openjdk-21-jre-headless caddy rsync postgresql-18 >/dev/null

# ---- folders ------------------------------------------------------------------
id pulsar >/dev/null 2>&1 || useradd --system --home /opt/pulsar --shell /usr/sbin/nologin pulsar
install -d -o pulsar -g pulsar /opt/pulsar/api /var/lib/pulsar/geoip
install -d /srv/pulsar/site /srv/pulsar/game /etc/pulsar

# ---- the API: production (8080) and the developer's copy (8081) ------------------
# Each reads its own variables (/etc/pulsar/api.env, api.dev.env); the port and the
# country database are the unit's. The copy is started only once its variables are there.
unit() { # name port folder envfile heap
  cat > "/etc/systemd/system/$1.service" <<UNIT
[Unit]
Description=Pulsar Kids API ($1)
After=network-online.target postgresql.service
Wants=network-online.target

[Service]
User=pulsar
WorkingDirectory=$3
EnvironmentFile=$4
Environment=PORT=$2 GEOIP_DB=/var/lib/pulsar/geoip/country.mmdb
ExecStart=/usr/bin/java -Xms64m -Xmx$5 -XX:+UseSerialGC -Dfile.encoding=UTF-8 -jar $3/pulsar-api.jar
Restart=always
RestartSec=5
# Spring's graceful shutdown takes up to 20 s.
TimeoutStopSec=30
NoNewPrivileges=true
ProtectSystem=full
ProtectHome=true
PrivateTmp=true

[Install]
WantedBy=multi-user.target
UNIT
}
install -d -o pulsar -g pulsar /opt/pulsar/api-dev
install -d /srv/pulsar-dev/site /srv/pulsar-dev/game
for f in /etc/pulsar/api.env /etc/pulsar/api.dev.env; do if [ -f "$f" ]; then chown root:pulsar "$f" && chmod 640 "$f"; fi; done
unit pulsar-api 8080 /opt/pulsar/api /etc/pulsar/api.env 384m
unit pulsar-api-dev 8081 /opt/pulsar/api-dev /etc/pulsar/api.dev.env 256m

# ---- the database: PostgreSQL 18, on this box only ----------------------------------
# Two databases, `pulsar` (prod) and `pulsar_dev`, each with its own role; the roles,
# their passwords and the data are made by scripts/aws/db-move.sh. Nothing listens
# beyond localhost, so the security group needs no new port.
cat > /etc/postgresql/18/main/conf.d/pulsar.conf <<'CONF'
# Pulsar Kids on a 2 GB box shared with two JVMs (scripts/aws/server-setup.sh).
listen_addresses = 'localhost'
max_connections = 40
shared_buffers = 128MB
effective_cache_size = 512MB
work_mem = 4MB
maintenance_work_mem = 64MB
CONF
systemctl enable postgresql >/dev/null
systemctl restart postgresql

# A dump of prod every night, the last 14 kept on the disk (scripts/aws/db-move.sh made the first).
install -d -o postgres -g postgres -m 700 /var/backups/pulsar
cat > /usr/local/bin/pulsar-db-backup <<'SH'
#!/usr/bin/env bash
set -euo pipefail
dir=/var/backups/pulsar
sudo -u postgres pg_dump -Fc pulsar > "$dir/pulsar-$(date -u +%F).dump"
find "$dir" -name 'pulsar-*.dump' -mtime +14 -delete
SH
chmod 755 /usr/local/bin/pulsar-db-backup
cat > /etc/systemd/system/pulsar-db-backup.service <<'UNIT'
[Unit]
Description=Dump the Pulsar Kids database
After=postgresql.service
[Service]
Type=oneshot
ExecStart=/usr/local/bin/pulsar-db-backup
UNIT
cat > /etc/systemd/system/pulsar-db-backup.timer <<'UNIT'
[Unit]
Description=Dump the Pulsar Kids database nightly
[Timer]
OnCalendar=*-*-* 03:30:00
Persistent=true
[Install]
WantedBy=timers.target
UNIT

# ---- the country database (DB-IP «IP to Country Lite», CC BY 4.0), monthly ---------
cat > /usr/local/bin/pulsar-geoip-update <<'SH'
#!/usr/bin/env bash
# This month's file, or last month's while this one is not out yet. The API reopens it by itself.
set -euo pipefail
dir=/var/lib/pulsar/geoip
for month in "$(date -u +%Y-%m)" "$(date -u -d "$(date -u +%Y-%m-01) -1 day" +%Y-%m)"; do
  if curl -fsSL "https://download.db-ip.com/free/dbip-country-lite-$month.mmdb.gz" -o "$dir/new.mmdb.gz"; then
    gunzip -f "$dir/new.mmdb.gz" && chown pulsar:pulsar "$dir/new.mmdb" && mv -f "$dir/new.mmdb" "$dir/country.mmdb"
    echo "geoip: $month"; exit 0
  fi
done
echo "geoip: no file to download" >&2; exit 1
SH
chmod 755 /usr/local/bin/pulsar-geoip-update
cat > /etc/systemd/system/pulsar-geoip.service <<'UNIT'
[Unit]
Description=Refresh the DB-IP country database
After=network-online.target
[Service]
Type=oneshot
ExecStart=/usr/local/bin/pulsar-geoip-update
UNIT
cat > /etc/systemd/system/pulsar-geoip.timer <<'UNIT'
[Unit]
Description=Refresh the DB-IP country database monthly
[Timer]
OnCalendar=*-*-03 04:00:00
Persistent=true
[Install]
WantedBy=timers.target
UNIT
[ -s /var/lib/pulsar/geoip/country.mmdb ] || /usr/local/bin/pulsar-geoip-update

systemctl daemon-reload
systemctl enable --now pulsar-geoip.timer >/dev/null
# Only once the database is there (db-move.sh); before that a dump would fail every night.
if sudo -u postgres psql -Atqc "select 1 from pg_database where datname = 'pulsar'" | grep -q 1; then
  systemctl enable --now pulsar-db-backup.timer >/dev/null
fi
systemctl enable pulsar-api >/dev/null
if [ -f /etc/pulsar/api.dev.env ]; then systemctl enable pulsar-api-dev >/dev/null; fi

# ---- CloudWatch agent: memory, swap and disk on the PulsarKids dashboard -----------
# The instance role pulsarkids-ec2 lets it write; EC2 itself only reports CPU and network.
if [ -f /tmp/pulsar-cloudwatch-agent.json ]; then
  if [ ! -x /opt/aws/amazon-cloudwatch-agent/bin/amazon-cloudwatch-agent-ctl ]; then
    curl -fsSL "https://amazoncloudwatch-agent.s3.amazonaws.com/ubuntu/$(dpkg --print-architecture)/latest/amazon-cloudwatch-agent.deb" -o /tmp/cwagent.deb
    dpkg -i -E /tmp/cwagent.deb >/dev/null
  fi
  /opt/aws/amazon-cloudwatch-agent/bin/amazon-cloudwatch-agent-ctl -a fetch-config -m ec2 -s -c file:/tmp/pulsar-cloudwatch-agent.json >/dev/null
fi

# ---- Caddy ----------------------------------------------------------------------
if [ -f /tmp/pulsar-Caddyfile ]; then
  caddy validate --config /tmp/pulsar-Caddyfile --adapter caddyfile
  install -m 644 /tmp/pulsar-Caddyfile /etc/caddy/Caddyfile
  systemctl reload caddy || systemctl restart caddy
fi
echo "setup: done"
