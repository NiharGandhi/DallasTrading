# Restore the original Dallas catalogue

The reference is https://dallas-trading.vercel.app/our-products. The checked-in products and details under public/data include all 54 original IDs. The checked-in list corrects the Siemens spelling. Run from the Hostinger checkout with Node 22, Payload dependencies including esbuild, and the production payload/.env. Check DATABASE_URI points to dallas_payload without printing credentials. Keep media and database backups together.

## Before importing

Run during a maintenance window. Stop on errors.

```bash
cd /var/www/DallasTrading
git pull --ff-only origin feature/cms-strapi
cd payload
backup=$(mktemp -d /root/dallas-catalogue.XXXXXXXX)
sudo -u postgres pg_dump -Fc dallas_payload > "$backup/catalogue.dump" &&
pg_restore -l "$backup/catalogue.dump" >/dev/null &&
cp -a media "$backup/" &&
sudo -u postgres psql -d dallas_payload -v ON_ERROR_STOP=1 < scripts/catalogue.sql &&
sh scripts/restore-catalogue.sh
```

The SQL adds a nullable JSON column. The preview reads the catalogue without importing. The original production snapshot should show 54 originals, 46 new, 54 pending. Check unexpected counts before applying. Do not run seed.js.

## Apply and verify

```bash
cd /var/www/DallasTrading/payload
sh scripts/restore-catalogue.sh --apply &&
sh scripts/restore-catalogue.sh &&
npm run build &&
pm2 restart payload --update-env
```

Expect verification of 54 records followed by zero pending. The importer preserves existing products, fills missing fields, uploads missing media and creates separate slugs for brand conflicts. It commits each product independently. After a partial failure, fix the reported issue and rerun. Existing slugs keep their current brand. Five restored variants use the suffixes _Hex or _Elite. Keep original supplemental files in public/uploads with the frontend.

Build the website from the repository root with the public CMS URL and publish build/ to the configured web root using the site's normal deployment process.

```bash
cd /var/www/DallasTrading
REACT_APP_STRAPI_URL=https://cms.dallastrading.net npm run build
```

Check /our-products/cable_jointing_kit for six products, search for Heat Shrink Termination, open its detail page, and check the office selector on /contact-us. The footer uses the Dubai office by name. Keep the city before the spaced hyphen in office names so the existing branch maps and addresses match.
