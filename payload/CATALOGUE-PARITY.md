# Catalogue audit

Comparison of the original Vercel data and the 109 public Payload products before archiving. The originalData ID identifies the retained record even when a seeded record owns its URL.

| Category | Before | Original | Archive |
|---|---:|---:|---:|
| Industrial Plugs & Sockets | 8 | 1 | 7 |
| Cable Jointing Kit/ Termination | 6 | 6 | 0 |
| Flexible/Rigid Conduit & Accessories | 6 | 2 | 4 |
| Resin Jointing Kits | 1 | 1 | 0 |
| GI Boxes | 2 | 1 | 1 |
| Scotch Tapes & Mastics | 10 | 8 | 2 |
| Industrial Cable Glands | 29 | 8 | 21 |
| Industrial Cable Lugs & Connectors | 10 | 0 | 10 |
| High Voltage Connectors | 5 | 4 | 1 |
| Cables | 4 | 4 | 0 |
| Cable Management System | 5 | 2 | 3 |
| Wires | 4 | 3 | 1 |
| PVC Conduits | 1 | 1 | 0 |
| Cable Ties | 2 | 1 | 1 |
| Industrial Fans | 1 | 1 | 0 |
| Wiring Devices | 8 | 7 | 1 |
| Switchgear Assembly | 2 | 1 | 1 |
| Switchgear Accessories | 3 | 2 | 1 |
| Laser Marking Machine | 2 | 1 | 1 |
| **Total** | **109** | **54** | **55** |

## Hostinger deployment

Use Node 22 and pause CMS edits during deployment. This replaces the earlier restore procedure for this 109-record installation. The original Vercel catalogue is authoritative for names, brands, descriptions, documents, photos and order. The migration keeps the 55 extra products in the same table with archived enabled and slugs prefixed with archived--. Five overlapping URLs return to the original brand. The public API only returns active products. Signed-in CMS users retain access to archived records.

Run the backup and preview first. Keep the backup path for rollback.

```bash
cd /var/www/DallasTrading
git pull --ff-only origin feature/cms-strapi &&
cd payload &&
backup=$(mktemp -d /root/dallas-parity.XXXXXXXX) &&
echo "$backup" &&
sudo -u postgres pg_dump -Fc dallas_payload > "$backup/catalogue.dump" &&
pg_restore -l "$backup/catalogue.dump" >/dev/null &&
cp -a media "$backup/" &&
sudo -u postgres psql -d dallas_payload -v ON_ERROR_STOP=1 < scripts/parity.sql &&
sh scripts/parity.sh
```

Expect 54 originals, 19 categories, 55 seeded extras and 0 already aligned. The SQL adds two columns only. The preview checks the exact seeded slug list and original ID mappings. Use a maintenance window for both builds. Keep the existing site deployment settings.

```bash
cd /var/www/DallasTrading/payload
npm run build &&
sh scripts/parity.sh --apply &&
pm2 restart payload --update-env
```

After Payload is ready, verify the anonymous API and build the public site.

```bash
cd /var/www/DallasTrading/payload
node scripts/verify-parity.mjs &&
cd .. &&
REACT_APP_STRAPI_URL=https://cms.dallastrading.net npm run build
```

Publish build/ using the existing website deployment process. Check /our-products/industrial_plugs_and_sockets/ for just Industrial Plug & Socket. The lugs category is intentionally empty.

The script prepares new media before the transaction. A failed transaction may leave reusable uploads. Product and category changes commit together after verification. If the script reports an unexpected state, stop and inspect the data. Do not run the old seed or restore scripts. To roll back the entire deployment, restore the fresh dump into a separate database, verify it, and switch the previous application release to that database and the matching media backup. Preserve newer changes before switching. To republish a single archived product, assign a unique slug and clear Archived in Payload.
