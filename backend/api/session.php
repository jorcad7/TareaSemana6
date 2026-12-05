<?php
declare(strict_types=1);
require_once __DIR__ . '/../bootstrap.php';

requireMethod('GET');
$user = $_SESSION['user'] ?? null;
if (!is_array($user) || !isset($user['name'], $user['email'])) {
    respond(401, ['error' => 'Tu sesión expiró. Inicia sesión nuevamente.']);
}

respond(200, ['user' => $user]);
