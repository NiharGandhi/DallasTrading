# SEO and news deployment

1. Back up the PostgreSQL database, current build, CMS release and Nginx configuration. Confirm the database has the expected tables. Run the additive migration with psql ON_ERROR_STOP against the Payload database. Never clear article content. The editor converts existing plain text when it reads a record. A save persists the Lexical document.
2. Deploy the compatible public React renderer before switching Payload. Keep that renderer if rolling back after a rich text save. Earlier clients assume every article is a string. Run the Payload production build using Node 22 and the checked-in import map. Restart the CMS and confirm a legacy article opens with the correct paragraphs. Use a test article to verify edit, save and reload.
3. For a staged frontend release, run these from the repository after npm run build and before switching builds.

```sh
node scripts/refresh-seo.cjs "$BUILD_DIR/build"
node scripts/refresh-home.cjs "$BUILD_DIR/build"
chown dallas-home "$BUILD_DIR/build"
chmod 755 "$BUILD_DIR/build"
find "$BUILD_DIR/build" -maxdepth 1 -type d -name '.seo-*' -exec chown -R dallas-home {} +
```

4. Stop both refresh timers and their oneshot services during every directory swap. Retain the Phase 7 home map. Install seo-map.conf in the Nginx http context. Replace the contents of the installed dallas-home-entry.conf with seo-entry.conf inside the existing SPA location. Make sure no other sitemap location or news directory rule takes precedence. Run nginx -t before reload. The original static assets, preview route and API locations must remain intact.
5. Install dallas-seo.service and dallas-seo.timer in /etc/systemd/system. After daemon-reload, start dallas-seo.service then dallas-home.service, and enable both timers. The SEO timer uses the same dedicated user and Node binary as Phase 7. It checks every two minutes after completion. Homepage hints continue refreshing separately each minute. Keep symlink traversal enabled for the generated seo-current folder. Do not cache generated HTML or metadata JSON as immutable assets.
6. Verify the live sitemap, article, category, product, homepage and preview HTML before declaring success. Expect one canonical per public route, route-specific social tags, a working homepage image preload, and no hidden products or noindex URLs in the sitemap. Confirm the title changes on client-side navigation. Check both service journals after a second cycle.

Rollback by disabling the SEO timer and stopping both refresh services, restoring the Nginx snippets and a compatible frontend build, testing and reloading Nginx, then restarting the homepage timer. Keep the additive columns and saved article content. A database restore can discard edits made since the backup.
