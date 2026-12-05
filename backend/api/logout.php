<?php
declare(strict_types=1);
require_once __DIR__ . '/../bootstrap.php';

requireMethod('POST');
requireCsrfToken();

$cookie = session_get_cookie_params();
$_SESSION = [];
setcookie(session_name(), '', [
    'expires' => time() - 42000,
    'path' => $cookie['path'],
    'secure' => $cookie['secure'],
    'httponly' => true,
    'samesite' => $cookie['samesite'] ?? 'Lax',
]);
session_destroy();

respond(200, ['message' => 'Sesión cerrada.']);
