<?php
// Shared helpers for the Grace Point Chapel API. PHP 7.4+ (no database needed).
declare(strict_types=1);
error_reporting(E_ALL & ~E_NOTICE & ~E_DEPRECATED);
ini_set('display_errors', '0');
const KINDS = ['events', 'photos', 'slides', 'videos', 'clips', 'ministries', 'docs'];
$CFG = require __DIR__ . '/config.php';
define('DATA', rtrim($CFG['data_dir'], '/'));
define('TRASH_MS', (int)$CFG['trash_days'] * 86400000);
if (!is_dir(DATA)) @mkdir(DATA, 0750, true);

function json_out($a, int $code = 200): void {
  http_response_code($code);
  header('Content-Type: application/json; charset=utf-8');
  header('Cache-Control: no-store');
  header('X-Content-Type-Options: nosniff');
  echo json_encode($a, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
  exit;
}
function now_ms(): int { return (int)round(microtime(true) * 1000); }

function seed(): array {
  return [
    'settings' => ['givingUrl' => '', 'social' => ['youtube' => ['on' => true, 'url' => '']]],
    'slides' => [
      ['id' => 's1', 'src' => '/img/worship-black-1920.webp', 'alt' => 'Worshippers lifting their hands', 'status' => 'live'],
      ['id' => 's2', 'src' => '/img/women-laugh-1920.webp', 'alt' => 'Friends laughing together', 'status' => 'live'],
      ['id' => 's3', 'src' => '/img/hands-crowd-1920.webp', 'alt' => 'A congregation lifting hands in worship', 'status' => 'live'],
      ['id' => 's4', 'src' => '/img/bible-hands-1920.webp', 'alt' => 'An open Bible and folded hands', 'status' => 'live'],
      ['id' => 's5', 'src' => '/img/hero-1920.webp', 'alt' => 'Hands raised in praise', 'status' => 'live'],
      ['id' => 's6', 'src' => '/img/family-1920.webp', 'alt' => 'A family together', 'status' => 'live'],
    ],
    'photos' => [
      ['id' => 'p1', 'src' => '/img/worship-black-1280.webp', 'caption' => 'Sunday worship', 'home' => true, 'status' => 'live'],
      ['id' => 'p2', 'src' => '/img/bible-hands-1280.webp', 'caption' => 'Around the Word', 'home' => true, 'status' => 'live'],
      ['id' => 'p3', 'src' => '/img/women-laugh-1280.webp', 'caption' => 'Fellowship', 'home' => true, 'status' => 'live'],
      ['id' => 'p4', 'src' => '/img/family-1280.webp', 'caption' => 'Church family', 'home' => true, 'status' => 'live'],
      ['id' => 'p5', 'src' => '/img/friends-1280.webp', 'caption' => 'Friendship', 'home' => true, 'status' => 'live'],
      ['id' => 'p6', 'src' => '/img/hands-crowd-1280.webp', 'caption' => 'Praise', 'home' => true, 'status' => 'live'],
      ['id' => 'p7', 'src' => '/img/bible-1280.webp', 'caption' => 'The Word of God', 'home' => true, 'status' => 'live'],
      ['id' => 'p8', 'src' => '/img/morning-1280.webp', 'caption' => 'Morning devotion', 'home' => true, 'status' => 'live'],
    ],
    'clips' => [
      ['id' => 'c1', 'title' => 'Welcome to Grace Point Chapel', 'sub' => 'Join us every Sunday', 'src' => '/media/welcome.mp4', 'poster' => '/media/welcome.jpg', 'duration' => 67, 'wide' => false, 'download' => true, 'status' => 'live'],
      ['id' => 'c2', 'title' => 'The Mark of Cain', 'sub' => 'Sermon highlight · Genesis 4', 'src' => '/media/mark-of-cain.mp4', 'poster' => '/media/mark-of-cain.jpg', 'duration' => 193, 'wide' => false, 'download' => true, 'status' => 'live'],
      ['id' => 'c3', 'title' => 'The Fall of Man', 'sub' => 'Sermon highlight · Genesis 3', 'src' => '/media/fall-of-man.mp4', 'poster' => '/media/fall-of-man.jpg', 'duration' => 149, 'wide' => false, 'download' => true, 'status' => 'live'],
    ],
    'ministries' => [
      ['id' => 'worship', 'name' => 'Worship and music', 'kind' => 'ministry', 'image' => '/img/worship-black-1280.webp', 'when' => '', 'where' => '', 'leader' => '', 'short' => '', 'about' => '', 'docs' => false, 'order' => 0, 'status' => 'live'],
      ['id' => 'prayer', 'name' => 'Prayer', 'kind' => 'ministry', 'image' => '/img/bible-hands-1280.webp', 'when' => '', 'where' => '', 'leader' => '', 'short' => '', 'about' => '', 'docs' => false, 'order' => 1, 'status' => 'live'],
      ['id' => 'children', 'name' => 'Children', 'kind' => 'ministry', 'image' => '/img/family-1280.webp', 'when' => '', 'where' => '', 'leader' => '', 'short' => '', 'about' => '', 'docs' => false, 'order' => 2, 'status' => 'live'],
      ['id' => 'youth', 'name' => 'Youth', 'kind' => 'ministry', 'image' => '/img/friends-1280.webp', 'when' => '', 'where' => '', 'leader' => '', 'short' => '', 'about' => '', 'docs' => false, 'order' => 3, 'status' => 'live'],
      ['id' => 'men', 'name' => 'Men', 'kind' => 'ministry', 'image' => '/img/hands-crowd-1280.webp', 'when' => '', 'where' => '', 'leader' => '', 'short' => '', 'about' => '', 'docs' => false, 'order' => 4, 'status' => 'live'],
      ['id' => 'women', 'name' => 'Women', 'kind' => 'ministry', 'image' => '/img/women-laugh-1280.webp', 'when' => '', 'where' => '', 'leader' => '', 'short' => '', 'about' => '', 'docs' => false, 'order' => 5, 'status' => 'live'],
      ['id' => 'media', 'name' => 'Media', 'kind' => 'ministry', 'image' => '/img/hero-1280.webp', 'when' => '', 'where' => '', 'leader' => '', 'short' => '', 'about' => '', 'docs' => false, 'order' => 6, 'status' => 'live'],
      ['id' => 'hospitality', 'name' => 'Hospitality and welcome', 'kind' => 'ministry', 'image' => '/img/morning-1280.webp', 'when' => '', 'where' => '', 'leader' => '', 'short' => '', 'about' => '', 'docs' => false, 'order' => 7, 'status' => 'live'],
      ['id' => 'wednesday-bible-study', 'name' => 'Wednesday Bible Study', 'kind' => 'study', 'image' => '/img/bible-1280.webp', 'when' => 'Every Wednesday · 8:00 – 9:00 PM (UK time)', 'where' => 'Online on Zoom', 'leader' => 'Grace Point', 'short' => 'Studying the book of Matthew.', 'about' => '', 'docs' => true, 'zoom' => true, 'order' => 8, 'status' => 'live'],
      ['id' => 'friday-bible-study', 'name' => 'Friday Bible Study', 'kind' => 'study', 'image' => '/img/bible-hands-1280.webp', 'when' => 'Every Friday · 9:15 – 10:15 PM (UK time)', 'where' => '', 'leader' => 'Emmanuel – Faith Seeking Understanding', 'short' => 'Studying the book of Luke.', 'about' => '', 'docs' => true, 'order' => 9, 'status' => 'live'],
      ['id' => 'home-fellowship', 'name' => 'Home Fellowship', 'kind' => 'fellowship', 'image' => '/img/family-1280.webp', 'when' => '', 'where' => '', 'leader' => '', 'short' => '', 'about' => '', 'docs' => false, 'order' => 10, 'status' => 'live'],
    ],
    'docs' => [], 'events' => [], 'videos' => [], 'texts' => new stdClass(),
  ];
}

/** Read-modify-write the content file under an exclusive lock. */
function with_db(?callable $fn = null, bool $write = false): array {
  $file = DATA . '/content.json';
  $fh = fopen($file, 'c+');
  if (!$fh) json_out(['error' => 'Storage is not writable. Check folder permissions for ' . basename(DATA)], 500);
  flock($fh, LOCK_EX); // low traffic site: one writer/reader at a time keeps it simple and safe
  $raw = stream_get_contents($fh);
  $db = $raw ? json_decode($raw, true) : null;
  if (!is_array($db)) { $db = seed(); $write = true; }
  foreach (seed() as $k => $v) if (!array_key_exists($k, $db)) { $db[$k] = $v; $write = true; }
  $changed = apply_rules($db);
  if ($fn) { $r = $fn($db); if ($r === false) $write = false; }
  if ($write || $changed) {
    ftruncate($fh, 0); rewind($fh);
    fwrite($fh, json_encode($db, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT));
    fflush($fh);
  }
  flock($fh, LOCK_UN); fclose($fh);
  return $db;
}

function end_of(array $e): int {
  $d = $e['showUntil'] ?? ($e['date'] ?? null);
  if (!$d) return PHP_INT_MAX;
  $t = strtotime($d . ' 23:59:59 Europe/London');
  return $t ? $t * 1000 : PHP_INT_MAX;
}

/** Expired events set to "delete" go to the trash; trash older than 30 days is removed. */
function apply_rules(array &$db): bool {
  $now = now_ms(); $changed = false;
  foreach ($db['events'] ?? [] as $i => $e) {
    if (($e['status'] ?? '') === 'live' && ($e['onExpire'] ?? 'past') === 'delete' && end_of($e) < $now) {
      $db['events'][$i]['status'] = 'trashed'; $db['events'][$i]['trashedAt'] = end_of($e); $changed = true;
    }
  }
  foreach (KINDS as $k) {
    $before = count($db[$k] ?? []);
    $keep = [];
    foreach ($db[$k] ?? [] as $x) {
      if (($x['status'] ?? '') === 'trashed' && $now - (int)($x['trashedAt'] ?? $now) > TRASH_MS) { delete_upload($x); continue; }
      $keep[] = $x;
    }
    $db[$k] = $keep;
    if (count($keep) !== $before) $changed = true;
  }
  return $changed;
}
/* ---------- version history (undo) ---------- */
function hist_dir(): string { $d = DATA . '/history'; if (!is_dir($d)) @mkdir($d, 0750, true); return $d; }
/** Save a copy of the content as it is NOW, before a change. Keeps the last 60 versions. */
function snapshot(string $label, bool $isUndo = false): void {
  $src = DATA . '/content.json'; if (!is_file($src)) return;
  $id = now_ms() . '-' . bin2hex(random_bytes(3));
  @file_put_contents(hist_dir() . "/$id.json", json_encode(['id' => $id, 'at' => now_ms(), 'label' => substr($label, 0, 120), 'isUndo' => $isUndo, 'db' => json_decode((string)file_get_contents($src), true)], JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE), LOCK_EX);
  $all = glob(hist_dir() . '/*.json'); rsort($all);
  foreach (array_slice($all, 60) as $old) @unlink($old);
}
function history_list(): array {
  $all = glob(hist_dir() . '/*.json'); rsort($all); $out = [];
  foreach (array_slice($all, 0, 60) as $f) { $j = json_decode((string)file_get_contents($f), true); if ($j) $out[] = ['id' => $j['id'], 'at' => $j['at'], 'label' => $j['label'], 'undone' => !empty($j['undone']), 'isUndo' => !empty($j['isUndo'])]; }
  return $out;
}
function delete_upload(array $x): void {
  return; // pictures are kept so that any older version can still be restored

  foreach (['src', 'image'] as $f) {
    $p = $x[$f] ?? '';
    if (strpos($p, '/uploads/') !== false) { $file = realpath(__DIR__ . '/../uploads/' . basename($p)); if ($file) @unlink($file); }
  }
}

function public_view(array $db): array {
  $now = now_ms();
  $live = fn($a) => array_values(array_filter($a ?? [], fn($x) => ($x['status'] ?? '') === 'live'));
  $ev = $live($db['events']);
  usort($ev, fn($a, $b) => strcmp($a['date'] ?? '', $b['date'] ?? ''));
  $up = array_values(array_filter($ev, fn($e) => end_of($e) >= $now));
  $past = array_reverse(array_values(array_filter($ev, fn($e) => end_of($e) < $now && ($e['onExpire'] ?? 'past') !== 'delete')));
  $mins = $live($db['ministries'] ?? seed()['ministries']);
  usort($mins, fn($a, $b) => ((int)($a['order'] ?? 0)) <=> ((int)($b['order'] ?? 0)));
  $docs = $live($db['docs'] ?? []);
  usort($docs, fn($a, $b) => strcmp($b['date'] ?? '', $a['date'] ?? ''));
  $hidden = array_values(array_map(fn($v) => $v['youtubeId'], array_filter($db['videos'] ?? [], fn($v) => ($v['status'] ?? '') !== 'live')));
  return ['ok' => true, 'upcoming' => $up, 'past' => $past, 'photos' => $live($db['photos']), 'slides' => $live($db['slides']),
    'videos' => $live($db['videos']), 'clips' => $live($db['clips'] ?? []),
    'ministries' => $mins, 'docs' => $docs, 'hiddenVideos' => $hidden, 'settings' => $db['settings'] ?? new stdClass(), 'texts' => (object)($db['texts'] ?? [])];
}

/* ---------- auth ---------- */
function start_session(): void {
  if (session_status() === PHP_SESSION_ACTIVE) return;
  $https = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') || (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https');
  session_name('gpc_admin');
  session_set_cookie_params(['lifetime' => 0, 'path' => '/', 'secure' => $https, 'httponly' => true, 'samesite' => 'Strict']);
  session_start();
}
function auth_file(): string { return DATA . '/auth.json'; }
function auth_hash(): ?string { $a = @json_decode((string)@file_get_contents(auth_file()), true); return $a['hash'] ?? null; }
function logged_in(): bool { start_session(); return !empty($_SESSION['gpc_ok']) && ($_SESSION['gpc_exp'] ?? 0) > time(); }
function csrf(): string { start_session(); if (empty($_SESSION['csrf'])) $_SESSION['csrf'] = bin2hex(random_bytes(16)); return $_SESSION['csrf']; }
function check_csrf(): void { $h = $_SERVER['HTTP_X_CSRF'] ?? ''; if (!hash_equals(csrf(), $h)) json_out(['error' => 'Your session expired. Reload the page and log in again.', 'csrf' => csrf()], 403); }

/** Simple brute-force guard: 6 failed logins per 15 minutes per IP. */
function rate_ok(bool $fail = false): bool {
  $f = DATA . '/login-attempts.json';
  $a = @json_decode((string)@file_get_contents($f), true) ?: [];
  $ip = hash('sha256', $_SERVER['REMOTE_ADDR'] ?? 'x'); $t = time();
  $a = array_filter($a, fn($x) => $t - $x['t'] < 900);
  if ($fail) { $a[] = ['ip' => $ip, 't' => $t]; @file_put_contents($f, json_encode(array_values($a)), LOCK_EX); }
  return count(array_filter($a, fn($x) => $x['ip'] === $ip)) < 6;
}

function body(): array { $j = json_decode((string)file_get_contents('php://input'), true); return is_array($j) ? $j : []; }
function clean_str($v, int $max = 2000): string { $v = trim(strip_tags((string)$v)); return function_exists('mb_substr') ? mb_substr($v, 0, $max) : substr($v, 0, $max); }
function clean_url($v): string {
  $v = trim((string)$v);
  if ($v === '') return '';
  if (preg_match('#^/(img|uploads|media)/[\w\-./]+$#', $v) && strpos($v, '..') === false) return $v;
  if (preg_match('#^https://[^\s"<>]+$#', $v)) return $v;
  return '';
}
function clean_date($v): string { return preg_match('/^\d{4}-\d{2}-\d{2}$/', (string)$v) ? (string)$v : ''; }
