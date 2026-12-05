<?php
declare(strict_types=1);
require_once __DIR__ . '/../bootstrap.php';

requireMethod('POST');
requireCsrfToken();

$input = json_decode(file_get_contents('php://input') ?: '', true);
$email = is_array($input) ? trim((string) ($input['email'] ?? '')) : '';
$password = is_array($input) ? (string) ($input['password'] ?? '') : '';
if (!filter_var($email, FILTER_VALIDATE_EMAIL) || $password === '') {
    respond(400, ['error' => 'Ingresa un correo válido y tu contraseña.']);
}

try {
    $statement = database()->prepare('SELECT nombre, email, contrasenia FROM registro WHERE email = ? LIMIT 1');
    $statement->bind_param('s', $email);
    $statement->execute();
    $user = $statement->get_result()->fetch_assoc();
    $statement->close();
} catch (Throwable $exception) {
    error_log('Error al consultar credenciales: ' . $exception->getMessage());
    respond(500, ['error' => 'No fue posible iniciar sesión. Intenta más tarde.']);
}

if (!$user || !password_verify($password, (string) $user['contrasenia'])) {
    respond(401, ['error' => 'Correo o contraseña incorrectos.']);
}

if (!session_regenerate_id(true)) {
    respond(500, ['error' => 'No fue posible crear una sesión segura.']);
}
$_SESSION['user'] = [
    'name' => (string) $user['nombre'],
    'email' => (string) $user['email'],
];
$_SESSION['last_activity'] = time();
$_SESSION['csrf_token'] = bin2hex(random_bytes(32));

respond(200, [
    'user' => $_SESSION['user'],
    'csrfToken' => $_SESSION['csrf_token'],
]);
