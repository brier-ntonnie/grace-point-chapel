<?php
// Admin API. Every change needs a logged-in session and a CSRF token.
require __DIR__ . '/lib.php';
header('X-Robots-Tag: noindex');
if ($_SERVER['REQUEST_METHOD'] !== 'POST') json_out(['error' => 'POST only'], 405);
$action = $_GET['action'] ?? '';
start_session();

switch ($action) {
  case 'status':
    json_out(['setup' => auth_hash() !== null, 'loggedIn' => logged_in(), 'csrf' => csrf()]);

  case 'setup': // first visit only: choose the admin password
    if (auth_hash() !== null) json_out(['error' => 'The admin password has already been set.'], 403);
    $p = (string)(body()['password'] ?? '');
    if (strlen($p) < 10) json_out(['error' => 'Use at least 10 characters.'], 400);
    if (@file_put_contents(auth_file(), json_encode(['hash' => password_hash($p, PASSWORD_DEFAULT), 'created' => date('c')]), LOCK_EX) === false)
      json_out(['error' => 'Could not save. Check that the data folder is writable.'], 500);
    @chmod(auth_file(), 0600);
    session_regenerate_id(true); $_SESSION['gpc_ok'] = 1; $_SESSION['gpc_exp'] = time() + 8 * 3600; unset($_SESSION['csrf']);
    json_out(['ok' => true, 'csrf' => csrf()]);

  case 'login':
    if (!rate_ok()) json_out(['error' => 'Too many attempts. Wait 15 minutes and try again.'], 429);
    $h = auth_hash();
    if (!$h || !password_verify((string)(body()['password'] ?? ''), $h)) { rate_ok(true); usleep(400000); json_out(['error' => 'Wrong password.'], 401); }
    session_regenerate_id(true); $_SESSION['gpc_ok'] = 1; $_SESSION['gpc_exp'] = time() + 8 * 3600; unset($_SESSION['csrf']);
    json_out(['ok' => true, 'csrf' => csrf()]);

  case 'logout':
    $_SESSION = []; session_destroy(); json_out(['ok' => true]);
}

if (!logged_in()) json_out(['error' => 'Please log in.'], 401);
check_csrf();
$_SESSION['gpc_exp'] = time() + 8 * 3600; // sliding expiry

function clean_item(string $kind, array $x): array {
  $st = $x['status'] ?? 'live';
  $o = ['status' => in_array($st, ['live', 'archived', 'trashed'], true) ? $st : 'live'];
  if (!empty($x['id'])) $o['id'] = preg_replace('/[^\w-]/', '', (string)$x['id']);
  if ($kind === 'events') {
    $o += ['title' => clean_str($x['title'] ?? '', 160), 'desc' => clean_str($x['desc'] ?? '', 1500), 'date' => clean_date($x['date'] ?? ''),
      'time' => clean_str($x['time'] ?? '', 60), 'location' => clean_str($x['location'] ?? '', 160), 'tag' => clean_str($x['tag'] ?? '', 30),
      'image' => clean_url($x['image'] ?? ''), 'showUntil' => clean_date($x['showUntil'] ?? ''), 'onExpire' => ($x['onExpire'] ?? '') === 'delete' ? 'delete' : 'past'];
    if ($o['title'] === '' || $o['date'] === '') json_out(['error' => 'An event needs a title and a date.'], 400);
  } elseif ($kind === 'photos' || $kind === 'slides') {
    $o += ['src' => clean_url($x['src'] ?? ''), 'caption' => clean_str($x['caption'] ?? '', 200), 'alt' => clean_str($x['alt'] ?? '', 200), 'home' => !empty($x['home'])];
    if ($o['src'] === '') json_out(['error' => 'Missing picture.'], 400);
  } elseif ($kind === 'clips') {
    $o += ['title' => clean_str($x['title'] ?? 'Video', 160), 'sub' => clean_str($x['sub'] ?? '', 160), 'src' => clean_url($x['src'] ?? ''),
      'poster' => clean_url($x['poster'] ?? ''), 'duration' => (int)($x['duration'] ?? 0), 'wide' => !empty($x['wide']), 'download' => !empty($x['download'])];
    if ($o['src'] === '') json_out(['error' => 'Missing video file.'], 400);
  } elseif ($kind === 'ministries') {
    $o += ['name' => clean_str($x['name'] ?? '', 120), 'kind' => in_array($x['kind'] ?? '', ['ministry', 'study', 'fellowship'], true) ? $x['kind'] : 'ministry',
      'when' => clean_str($x['when'] ?? '', 120), 'where' => clean_str($x['where'] ?? '', 160), 'leader' => clean_str($x['leader'] ?? '', 160),
      'short' => clean_str($x['short'] ?? '', 300), 'about' => clean_str($x['about'] ?? '', 6000), 'image' => clean_url($x['image'] ?? ''),
      'docs' => !empty($x['docs']), 'zoom' => !empty($x['zoom']), 'order' => (int)($x['order'] ?? 0)];
    if ($o['name'] === '') json_out(['error' => 'A ministry needs a name.'], 400);
    if (empty($o['id'])) $o['id'] = trim(preg_replace('/[^a-z0-9]+/', '-', strtolower($o['name'])), '-') ?: bin2hex(random_bytes(4));
  } elseif ($kind === 'docs') {
    $o += ['title' => clean_str($x['title'] ?? '', 200), 'folder' => preg_replace('/[^\w-]/', '', (string)($x['folder'] ?? 'sermons')) ?: 'sermons',
      'date' => clean_date($x['date'] ?? ''), 'scripture' => clean_str($x['scripture'] ?? '', 120), 'by' => clean_str($x['by'] ?? '', 120),
      'note' => clean_str($x['note'] ?? '', 400), 'src' => clean_url($x['src'] ?? ''), 'size' => (int)($x['size'] ?? 0), 'pages' => (int)($x['pages'] ?? 0)];
    if ($o['title'] === '' || $o['src'] === '') json_out(['error' => 'A PDF needs a title and a file.'], 400);
  } elseif ($kind === 'videos') {
    $id = (string)($x['youtubeId'] ?? '');
    if (!preg_match('/^[\w-]{11}$/', $id)) json_out(['error' => 'Invalid YouTube video.'], 400);
    $o += ['youtubeId' => $id, 'title' => clean_str($x['title'] ?? 'Sermon', 200), 'source' => ($x['source'] ?? '') === 'feed' ? 'feed' : 'manual',
      'published' => preg_match('/^[\d\-T:.+Z]+$/', (string)($x['published'] ?? '')) ? $x['published'] : date('c')];
  }
  if ($o['status'] === 'trashed') $o['trashedAt'] = now_ms();
  return $o;
}

$b = body();
$kind = $b['kind'] ?? '';
if (in_array($action, ['save', 'status_set', 'purge', 'reorder'], true) && !in_array($kind, KINDS, true)) json_out(['error' => 'Unknown content type.'], 400);

function sing(string $k): string { return ['ministries' => 'ministry', 'docs' => 'PDF', 'clips' => 'video', 'slides' => 'hero picture'][$k] ?? rtrim($k, 's'); }
$labels = ['save' => 'Saved ' . sing($kind) . (isset($b['item']['title']) ? ': ' . clean_str($b['item']['title'], 60) : (isset($b['item']['name']) ? ': ' . clean_str($b['item']['name'], 60) : (isset($b['item']['caption']) && $b['item']['caption'] ? ': ' . clean_str($b['item']['caption'], 60) : ''))),
  'status_set' => (['live' => 'Restored', 'archived' => 'Archived', 'trashed' => 'Deleted'][$b['status'] ?? ''] ?? 'Changed') . ' ' . sing($kind),
  'purge' => 'Deleted for good: ' . sing($kind), 'reorder' => 'Changed the order of ministries', 'settings' => 'Changed settings', 'texts' => clean_str($b['label'] ?? 'Edited text', 80), 'reset' => 'Reset whole site to original'];
if (isset($labels[$action])) snapshot($labels[$action]);

switch ($action) {
  case 'history':
    json_out(['history' => history_list(), 'csrf' => csrf()]);

  case 'restore':
    $id = preg_replace('/[^\w-]/', '', (string)($b['id'] ?? ''));
    $f = hist_dir() . "/$id.json";
    $j = is_file($f) ? json_decode((string)file_get_contents($f), true) : null;
    if (!$j || !is_array($j['db'] ?? null)) json_out(['error' => 'That version is no longer available.'], 404);
    snapshot('Went back to: ' . $j['label']);
    $old = $j['db'];
    $db = with_db(function (&$db) use ($old) { $db = $old; }, true);
    json_out(['db' => $db, 'csrf' => csrf()]);

  case 'undo': // go back one real change at a time; pressing Undo again goes further back
    $pick = null;
    foreach (history_list() as $h) if (!$h['isUndo'] && !$h['undone']) { $pick = $h; break; }
    if (!$pick) json_out(['error' => 'Nothing left to undo.'], 400);
    $f = hist_dir() . '/' . $pick['id'] . '.json'; $j = json_decode((string)file_get_contents($f), true);
    snapshot('Undid: ' . $j['label'], true);
    $j['undone'] = true; @file_put_contents($f, json_encode($j, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE), LOCK_EX);
    $old = $j['db'];
    $db = with_db(function (&$db) use ($old) { $db = $old; }, true);
    json_out(['db' => $db, 'csrf' => csrf()]);

  case 'reset':
    $db = with_db(function (&$db) { $db = seed(); }, true);
    json_out(['db' => $db, 'csrf' => csrf()]);

  case 'texts':
    $ch = (array)($b['changes'] ?? []);
    $db = with_db(function (&$db) use ($ch) {
      $t = (array)($db['texts'] ?? []);
      foreach ($ch as $k => $v) {
        $k = preg_replace('/[^\w.]/', '', (string)$k); if ($k === '') continue;
        if ($v === null || $v === '') { unset($t[$k]); continue; }
        $t[$k] = strpos($k, 'img.') === 0 ? clean_url($v) : clean_str($v, 3000);
        if ($t[$k] === '') unset($t[$k]);
      }
      $db['texts'] = (object)$t;
    }, true);
    json_out(['db' => $db, 'csrf' => csrf()]);

  case 'all':
    json_out(['db' => with_db(), 'csrf' => csrf()]);

  case 'save':
    $it = clean_item($kind, (array)($b['item'] ?? []));
    $db = with_db(function (&$db) use ($kind, $it) {
      foreach ($db[$kind] as $i => $x) if (isset($it['id']) && $x['id'] === $it['id']) { $db[$kind][$i] = array_merge($x, $it); return; }
      if ($kind === 'videos') foreach ($db[$kind] as $i => $x) if ($x['youtubeId'] === $it['youtubeId']) { $db[$kind][$i] = array_merge($x, $it); return; }
      if ($kind === 'ministries') { $ids = array_column($db[$kind], 'id'); $base = $it['id']; $n = 2; while (in_array($it['id'], $ids, true)) $it['id'] = $base . '-' . $n++; $it['order'] = count($db[$kind]); }
      $it['id'] = $it['id'] ?? bin2hex(random_bytes(6)); $it['createdAt'] = now_ms();
      if ($kind === 'ministries') $db[$kind][] = $it; else array_unshift($db[$kind], $it);
    }, true);
    json_out(['db' => $db, 'csrf' => csrf()]);

  case 'status_set':
    $id = (string)($b['id'] ?? ''); $s = (string)($b['status'] ?? '');
    if (!in_array($s, ['live', 'archived', 'trashed'], true)) json_out(['error' => 'Bad status'], 400);
    $db = with_db(function (&$db) use ($kind, $id, $s) {
      foreach ($db[$kind] as $i => $x) if ($x['id'] === $id) {
        $db[$kind][$i]['status'] = $s;
        if ($s === 'trashed') $db[$kind][$i]['trashedAt'] = now_ms(); else unset($db[$kind][$i]['trashedAt']);
        // restoring an expired "delete" event keeps it as a past event instead of trashing it again
        if ($s === 'live' && $kind === 'events' && end_of($x) < now_ms()) $db[$kind][$i]['onExpire'] = 'past';
      }
    }, true);
    json_out(['db' => $db, 'csrf' => csrf()]);

  case 'purge':
    $id = (string)($b['id'] ?? '');
    $db = with_db(function (&$db) use ($kind, $id) {
      $db[$kind] = array_values(array_filter($db[$kind], function ($x) use ($id) { if ($x['id'] === $id) { delete_upload($x); return false; } return true; }));
    }, true);
    json_out(['db' => $db, 'csrf' => csrf()]);

  case 'reorder':
    $ids = array_map(fn($v) => preg_replace('/[^\w-]/', '', (string)$v), (array)($b['ids'] ?? []));
    $db = with_db(function (&$db) use ($kind, $ids) {
      foreach ($db[$kind] as $i => $x) { $p = array_search($x['id'], $ids, true); if ($p !== false) $db[$kind][$i]['order'] = $p; }
    }, true);
    json_out(['db' => $db, 'csrf' => csrf()]);

  case 'upload_pdf':
    global $CFG;
    $f = $_FILES['file'] ?? null;
    if (!$f || $f['error'] !== UPLOAD_ERR_OK) json_out(['error' => 'Upload failed. The PDF may be bigger than the hosting allows.'], 400);
    $max = (int)($CFG['max_pdf_mb'] ?? 30);
    if ($f['size'] > $max * 1048576) json_out(['error' => "PDF is too large (max $max MB)."], 400);
    $fh = fopen($f['tmp_name'], 'rb'); $head = fread($fh, 5); fclose($fh);
    if ($head !== '%PDF-') json_out(['error' => 'Only PDF files.'], 400);
    $dir = __DIR__ . '/../uploads/pdf'; if (!is_dir($dir)) @mkdir($dir, 0755, true);
    $nice = trim(preg_replace('/[^a-z0-9]+/', '-', strtolower(pathinfo((string)$f['name'], PATHINFO_FILENAME))), '-');
    $out = substr($nice ?: 'document', 0, 60) . '-' . bin2hex(random_bytes(3)) . '.pdf';
    if (!move_uploaded_file($f['tmp_name'], "$dir/$out")) json_out(['error' => 'Could not save the PDF.'], 500);
    @chmod("$dir/$out", 0644);
    json_out(['url' => '/uploads/pdf/' . $out, 'size' => (int)$f['size'], 'csrf' => csrf()]);

  case 'settings':
    $s = (array)($b['settings'] ?? []);
    $url = clean_url($s['givingUrl'] ?? '');
    $soc = [];
    foreach ((array)($s['social'] ?? []) as $k => $v) { $k = preg_replace('/[^a-z]/', '', (string)$k); if ($k) $soc[$k] = ['on' => !empty($v['on']), 'url' => clean_url($v['url'] ?? '')]; }
    $db = with_db(function (&$db) use ($url, $soc, $s) { if (array_key_exists('givingUrl', $s)) $db['settings']['givingUrl'] = $url; if ($soc) $db['settings']['social'] = $soc; }, true);
    json_out(['db' => $db, 'csrf' => csrf()]);

  case 'upload_video':
    global $CFG;
    $f = $_FILES['file'] ?? null;
    if (!$f || $f['error'] !== UPLOAD_ERR_OK) json_out(['error' => 'Upload failed. The video may be bigger than the hosting allows (see upload_max_filesize in cPanel → PHP options).'], 400);
    $max = (int)($CFG['max_video_mb'] ?? 300);
    if ($f['size'] > $max * 1048576) json_out(['error' => "Video is too large (max $max MB)."], 400);
    $fh = fopen($f['tmp_name'], 'rb'); $head = fread($fh, 16); fclose($fh);
    $ext = substr($head, 4, 4) === 'ftyp' ? 'mp4' : (substr($head, 0, 4) === "\x1A\x45\xDF\xA3" ? 'webm' : null);
    if (!$ext) json_out(['error' => 'Only MP4 or WebM videos.'], 400);
    $dir = __DIR__ . '/../uploads'; if (!is_dir($dir)) @mkdir($dir, 0755, true);
    $out = date('Ymd') . '-' . bin2hex(random_bytes(6)) . '.' . $ext;
    if (!move_uploaded_file($f['tmp_name'], "$dir/$out")) json_out(['error' => 'Could not save the video.'], 500);
    @chmod("$dir/$out", 0644);
    json_out(['url' => '/uploads/' . $out, 'csrf' => csrf()]);

  case 'upload':
    global $CFG;
    $f = $_FILES['file'] ?? null;
    if (!$f || $f['error'] !== UPLOAD_ERR_OK) json_out(['error' => 'Upload failed. Try a smaller picture.'], 400);
    if ($f['size'] > $CFG['max_upload_mb'] * 1048576) json_out(['error' => 'Picture is too large (max ' . $CFG['max_upload_mb'] . ' MB).'], 400);
    $info = @getimagesize($f['tmp_name']);
    $types = [IMAGETYPE_JPEG => 'jpg', IMAGETYPE_PNG => 'png', IMAGETYPE_WEBP => 'webp'];
    if (!$info || !isset($types[$info[2]])) json_out(['error' => 'Only JPG, PNG or WebP pictures.'], 400);
    $dir = __DIR__ . '/../uploads'; if (!is_dir($dir)) @mkdir($dir, 0755, true);
    $name = date('Ymd') . '-' . bin2hex(random_bytes(6));
    $out = null;
    // re-encode with GD: strips anything hidden in the file and makes it smaller (max 1800px)
    if (function_exists('imagecreatefromstring')) {
      $img = @imagecreatefromstring((string)file_get_contents($f['tmp_name']));
      if ($img) {
        $w = imagesx($img); $h = imagesy($img); $s = min(1, 1800 / max($w, $h));
        if ($s < 1) { $r = imagescale($img, (int)round($w * $s), (int)round($h * $s), IMG_BICUBIC); if ($r) { imagedestroy($img); $img = $r; } }
        if (function_exists('imagewebp')) { $out = "$name.webp"; imagewebp($img, "$dir/$out", 80); }
        else { $out = "$name.jpg"; imagejpeg($img, "$dir/$out", 84); }
        imagedestroy($img);
      }
    }
    if (!$out) { $out = $name . '.' . $types[$info[2]]; if (!move_uploaded_file($f['tmp_name'], "$dir/$out")) json_out(['error' => 'Could not save the picture.'], 500); }
    @chmod("$dir/$out", 0644);
    json_out(['url' => '/uploads/' . $out, 'csrf' => csrf()]);
}
json_out(['error' => 'Unknown action'], 400);
