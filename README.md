# Grace Point Chapel website

Next.js 16 site for **gracepointchapel.org**, exported as plain static files (very fast) with a small PHP admin API, so it runs on ordinary cPanel hosting such as **Shujaa Host**. There's no database and no Node server to keep running.

## What's inside

| Folder | What it is |
|---|---|
| `app/` | The pages: Home, About, Sermons & Gallery, Events, Visit, Give and Admin |
| `components/` | The hero, events, YouTube grid, photos, header and footer |
| `lib/texts.js` | **Every editable word and picture**, with its original wording |
| `lib/site.js` | Fixed church details used for Google (schema, page titles) |
| `public/api/` | PHP admin API: content, uploads, YouTube feed, history and undo |
| `public/.htaccess` | Speed (caching, compression), HTTPS redirect and security rules |

## Build

```bash
npm install
npm run build        # creates the folder  out/
```

## Put it on Shujaa Host (cPanel)

1. Run `npm run build`, or download **shujaa-upload.zip** from the latest GitHub Actions run (Actions → latest run → Artifacts).
2. In cPanel, open **File Manager → public_html**.
3. Upload the zip and **Extract** it there. The `index.html`, `_next`, `api` and `img` folders must sit directly inside `public_html`.
4. Turn on **SSL** (cPanel → SSL/TLS Status → Run AutoSSL). The `.htaccess` sends every visitor to `https://`.
5. Make sure the PHP version is **7.4 or newer** (cPanel → Select PHP Version). 8.2 is recommended, with the `gd`, `curl` and `mbstring` extensions turned on.
6. Visit **https://gracepointchapel.org/admin/** once and **create the admin password**. Only the first visitor can do this, so do it straight away.
7. Recommended: move the content store out of public_html. Create `/home/USERNAME/gpc-data`, then set `'data_dir' => '/home/USERNAME/gpc-data'` in `api/config.php`.

To update the site later, rebuild and upload again. **Don't overwrite `api/data/` or `uploads/`**, because they hold everything edited in the admin.

## Admin (gracepointchapel.org/admin)

- **Text & pictures:** change every heading, paragraph, verse, contact detail, bank detail and picture on every page. Put words between `*stars*` to make them gold italic. Each field has a **Use original** button.
- **Events:** add a poster, date, time and place. Choose how long the post shows (until the event day, 1 week, 2 weeks, 1 month or a chosen date). When the time ends, the post either moves to **Past events** or is **deleted** (deleted posts sit in Trash for 30 days first).
- **Sermon videos:** new uploads on the YouTube channel appear by themselves. You can hide any video or add others by link.
- **Photos / Hero pictures:** upload, caption, show on the home page, archive or delete.
- **Archive:** hidden but kept, and can be restored any time.
- **Trash:** kept for 30 days, then removed automatically. It can be restored before then.
- **↶ Undo / History & undo:** every change is saved as a version. Undo steps back one change at a time. **Go back** restores any earlier version. **Reset whole site to original** puts everything back as first built, and can itself be undone.

## YouTube

`api/youtube.php` reads the channel's public feed. That feed lists the latest 15 videos and is cached for 20 minutes. To list every video, add a free YouTube Data API key in `api/config.php` (`youtube_api_key`).

On a computer, hovering over a video plays a muted preview. On a phone, the card in the middle of the screen previews like the YouTube app, unless data saver is on. Tapping a video opens the full player.

## Preview on GitHub Pages

Every push to `main` publishes a preview. GitHub Pages can't run PHP, so the admin runs in **preview mode** there: changes are saved only in your own browser. Use it to try things; the real admin is on Shujaa Host.

## Photos

The stock photos (people from different backgrounds, as fits a London church) are free Unsplash images. You can swap any of them for real church photos in **Admin → Text & pictures** and **Hero pictures**.
