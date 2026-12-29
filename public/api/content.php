<?php
// Public, read-only content for the website.
require __DIR__ . '/lib.php';
if (isset($_GET['ping'])) json_out(['ok' => true]);
json_out(public_view(with_db()));
