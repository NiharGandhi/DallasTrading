# Dallas Trading product builder

Open Products → Create New. Enter the name, choose the category, add a photo, manufacturer name, summary and optional datasheet. Check **Hide from website** before saving work in progress. Saving a visible product publishes immediately. Preview product page shows unsaved content without site navigation and reviews.

Use **Add Section** for headings, rich text, bullets, specifications, technical tables, diagrams, galleries, manufacturer logos, expandable content and downloads. Use the drag handles to reorder. Label blocks using Payload’s optional block name to find them in a long list. The first full-width break separates the summary beside the main image from content below both columns. A PDF takes priority over an external HTTPS link. For spreadsheets, select the first input and paste rectangular tab-separated data. Start at the first heading to include column names. Pasting replaces cells starting at the selected position and grows the table as needed.

## Deploy on Hostinger

Run from the repository root with the existing root and payload dependencies installed. Use the same Node environment as the current Payload deployment. Pause editorial changes until verification finishes. Confirm payload/.env points at dallas_payload. The migration uses the local Payload API and the checked-out asset files. The root dependencies provide htmlparser2. Keep media and database backups together.

```bash
cd /var/www/DallasTrading
git pull --ff-only origin feature/cms-strapi
cd payload
backup=$(mktemp -d /root/dallas-builder.XXXXXXXX) &&
sudo -u postgres pg_dump -Fc dallas_payload > "$backup/database.dump" &&
pg_restore -l "$backup/database.dump" >/dev/null &&
cp -a media "$backup/" &&
echo "Backup completed $backup"
```

Only continue after backup confirmation.

```bash
role=$(node --env-file=.env -p 'decodeURIComponent(new URL(process.env.DATABASE_URI).username)') &&
test -n "$role" &&
sudo -u postgres psql -d dallas_payload -v ON_ERROR_STOP=1 -v payload_role="$role" < scripts/product-builder.sql &&
node --test scripts/product-builder.test.mjs &&
sh scripts/product-builder.sh
```

The SQL adds columns and child tables. The dry run reads the live products and checks source assets. Expect 54 pending on the first run after catalogue parity. The missing MK-CEILING-ACCESSORIES-Tech.pdf warning is expected unless supplied in public/uploads. Add this PDF later with a download block on Ceiling Rose. Stop on unexpected missing files or counts.

```bash
npm run build &&
sh scripts/product-builder.sh --apply &&
sh scripts/product-builder.sh &&
pm2 restart payload --update-env &&
cd .. &&
REACT_APP_STRAPI_URL=https://cms.dallastrading.net npm run build
```

Verify zero pending, then hard refresh Products and check a cable, a multi-row table, a gallery and the PDF buttons. Test Create New with Hide from website checked. The script converts the original 54 from their current CMS fields and leaves archived extras alone. Previously created products outside the original set retain their older rendering. Product changes are transactional. File uploads occur first and can be reused on retry. Never rerun the old catalogue parity scripts to deploy this feature.

## Rollback

If conversion fails, leave the previous release running and investigate the error. The product transaction rolls back. If reverting after a successful conversion, restore the preceding application release and its build artifacts together. The added columns and tables can remain in place. The old code uses the retained original fields. It cannot display builder-only edits or new block content. Preserve the current database and media before any restore. Restoring a pre-deploy backup replaces later edits, so reconcile them separately first.
