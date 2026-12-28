<?php
// ตอบราคาทีละรายการให้กล่องแชท ตัวราคาอยู่ใน chat-prices.php ซึ่งเปิดตรงๆ ไม่ได้ และไม่อยู่ใน GitHub
declare(strict_types=1);
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Robots-Tag: noindex, nofollow');

function out(int $code, array $data): void {
    http_response_code($code);
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') out(405, ['error' => 'method']);
$host = parse_url($_SERVER['HTTP_ORIGIN'] ?? '', PHP_URL_HOST);
if (!in_array($host, ['apvcroof.com', 'www.apvcroof.com'], true)) out(403, ['error' => 'origin']);
$body = json_decode((string)file_get_contents('php://input', false, null, 0, 500), true);
$key = is_array($body) && is_string($body['k'] ?? null) ? $body['k'] : '';
if (!preg_match('/^[a-z0-9.-]{2,30}$/', $key)) out(400, ['error' => 'key']);

// จำกัด 40 ครั้งต่อ 10 นาทีต่อคน กันคนดูดราคาทั้งตาราง (ไม่เก็บเลข IP ตรงๆ)
function allowed(string $dir, string $ip): bool {
    if (!is_dir($dir) && !@mkdir($dir, 0700, true) && !is_dir($dir)) return false;
    $f = @fopen($dir . '/usage.json', 'c+');
    if (!$f || !flock($f, LOCK_EX)) return false;
    $slot = intdiv(time(), 600);
    $u = json_decode((string)stream_get_contents($f), true);
    if (!is_array($u) || ($u['slot'] ?? 0) !== $slot) $u = ['slot' => $slot, 'salt' => bin2hex(random_bytes(16)), 'ip' => []];
    $id = substr(hash('sha256', $u['salt'] . $ip), 0, 16);
    $u['ip'][$id] = ($u['ip'][$id] ?? 0) + 1;
    rewind($f);
    ftruncate($f, 0);
    fwrite($f, json_encode($u));
    fflush($f);
    flock($f, LOCK_UN);
    fclose($f);
    return $u['ip'][$id] <= 40;
}
if (!allowed(sys_get_temp_dir() . '/besser-chat', $_SERVER['REMOTE_ADDR'] ?? '')) out(429, ['error' => 'limit']);

define('BESSER_CHAT', 1);
$file = __DIR__ . '/chat-prices.php';
$prices = is_file($file) ? require $file : null;
if (!is_array($prices)) out(503, ['error' => 'not_configured']);
if (!isset($prices[$key]) && !empty($prices['range']['hide'])) $key = 'range';
if (!isset($prices[$key])) out(404, ['error' => 'none']);
out(200, $prices[$key]);
