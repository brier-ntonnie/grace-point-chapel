<?php
// Latest videos from the church YouTube channel, cached so the site stays fast.
require __DIR__ . '/lib.php';
global $CFG;
$cid = $CFG['youtube_channel_id']; $key = $CFG['youtube_api_key'];
$cache = DATA . '/youtube-cache.json';
$ttl = max(5, (int)$CFG['youtube_cache_minutes']) * 60;
if (is_file($cache) && time() - filemtime($cache) < $ttl) { header('Content-Type: application/json'); header('Cache-Control: public, max-age=300'); readfile($cache); exit; }

function get_url(string $u): ?string {
  if (function_exists('curl_init')) {
    $c = curl_init($u);
    curl_setopt_array($c, [CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 8, CURLOPT_FOLLOWLOCATION => true, CURLOPT_USERAGENT => 'GracePointChapel-Site/1.0']);
    $r = curl_exec($c); $code = curl_getinfo($c, CURLINFO_HTTP_CODE); curl_close($c);
    return ($r !== false && $code < 400) ? $r : null;
  }
  $r = @file_get_contents($u, false, stream_context_create(['http' => ['timeout' => 8, 'header' => "User-Agent: GracePointChapel-Site/1.0\r\n"]]));
  return $r === false ? null : $r;
}

$videos = [];
if ($key) { // full list through the official API (uploads playlist)
  $pl = 'UU' . substr($cid, 2); $tok = '';
  for ($p = 0; $p < 4; $p++) {
    $j = json_decode((string)get_url('https://www.googleapis.com/youtube/v3/playlistItems?part=snippet&maxResults=50&playlistId=' . $pl . '&key=' . urlencode($key) . ($tok ? '&pageToken=' . $tok : '')), true);
    foreach ($j['items'] ?? [] as $it) { $s = $it['snippet']; $id = $s['resourceId']['videoId'] ?? '';
      if ($id && ($s['title'] ?? '') !== 'Private video') $videos[] = ['youtubeId' => $id, 'title' => $s['title'], 'published' => $s['publishedAt'] ?? '', 'source' => 'feed']; }
    $tok = $j['nextPageToken'] ?? ''; if (!$tok) break;
  }
}
if (!$videos) { // no key: the public RSS feed (latest 15 videos)
  $xml = get_url('https://www.youtube.com/feeds/videos.xml?channel_id=' . urlencode($cid));
  if ($xml && ($x = @simplexml_load_string($xml))) {
    $x->registerXPathNamespace('yt', 'http://www.youtube.com/xml/schemas/2015');
    foreach ($x->entry as $e) {
      $id = (string)$e->children('yt', true)->videoId;
      if ($id) $videos[] = ['youtubeId' => $id, 'title' => (string)$e->title, 'published' => (string)$e->published, 'source' => 'feed'];
    }
  }
}
if (!$videos && is_file($cache)) { header('Content-Type: application/json'); readfile($cache); exit; } // keep the last good list
$out = json_encode(['videos' => $videos, 'fetched' => date('c')], JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
if ($videos) @file_put_contents($cache, $out, LOCK_EX);
header('Content-Type: application/json'); header('Cache-Control: public, max-age=300');
echo $out;
