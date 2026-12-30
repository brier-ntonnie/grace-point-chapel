<?php
// Grace Point Chapel — server settings. Safe to edit on the host.
// The admin password is NOT stored here: it is created on the first visit to /admin
// and saved (hashed) in data/auth.json.
return [
  // YouTube channel to pull sermons from
  'youtube_channel_id' => 'UCtILuwrB5qGiGWw-8Y-XCPg',
  // Optional: a YouTube Data API key lets the site list ALL videos, not just the latest 15.
  'youtube_api_key'    => '',
  'youtube_cache_minutes' => 20,
  // Where content is stored. Best: a folder OUTSIDE public_html, e.g. '/home/USERNAME/gpc-data'
  'data_dir' => getenv('GPC_DATA') ?: __DIR__ . '/data',
  'trash_days' => 30,
  'max_upload_mb' => 8,
  // Videos: cPanel's PHP limits (upload_max_filesize, post_max_size) must be at least this big too
  'max_video_mb' => 300,
  // Sermon and Bible study notes (PDF)
  'max_pdf_mb' => 30,
];
