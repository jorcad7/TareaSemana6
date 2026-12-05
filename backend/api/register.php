<?php
declare(strict_types=1);
require_once __DIR__ . '/../bootstrap.php';

requireMethod('POST');
requireCsrfToken();

$input = json_decode(file_get_contents('php://input') ?: '', true);
$name = is_array($input) ? trim((string) ($input['nombre'] ?? '')) : '';
$surname = is_array($input) ? trim((string) ($input['apellido'] ?? '')) : '';
$gender = is_array($input) ? (string) ($input['genero'] ?? '') : '';
$email = is_array($input) ? trim((string) ($input['email'] ?? '')) : '';
$password = is_array($input) ? (string) ($input['password'] ?? '') : '';
$phone = is_array($input) ? trim((string) ($input['telefono'] ?? '')) : '';

if (
    $name === '' || $surname === '' ||
    !in_array($gender, ['m', 'f', 'o'], true) ||
    !filter_var($email, FILTER_VALIDATE_EMAIL) ||
    strlen($password) < 8 ||
    strlen($name) > 100 || strlen($surname) > 100 ||
    strlen($email) > 254 || strlen($phone) > 30
) {
    respond(400, ['error' => 'Revisa los campos. La contraseña debe tener al menos 8 caracteres.']);
}

try {
    $db = database();
    $exists = $db->prepare('SELECT 1 FROM registro WHERE email = ? LIMIT 1');
    $exists->bind_param('s', $email);
    $exists->execute();
    $exists->store_result();
    $emailExists = $exists->num_rows > 0;
    $exists->close();
    if ($emailExists) {
        respond(400, ['error' => 'Ya existe una cuenta con ese correo.']);
    }

    $statement = $db->prepare(
        'INSERT INTO registro (nombre, apellido, genero, email, contrasenia, telefono) VALUES (?, ?, ?, ?, ?, ?)'
    );
    $hashedPassword = password_hash($password, PASSWORD_DEFAULT);
    $phoneValue = $phone === '' ? null : $phone;
    $statement->bind_param('ssssss', $name, $surname, $gender, $email, $hashedPassword, $phoneValue);
    $statement->execute();
    $statement->close();
} catch (Throwable $exception) {
    if ($exception instanceof mysqli_sql_exception && $exception->getCode() === 1062) {
        respond(400, ['error' => 'Ya existe una cuenta con ese correo.']);
    }
    error_log('Error al registrar usuario: ' . $exception->getMessage());
    respond(500, ['error' => 'No fue posible crear la cuenta. Intenta más tarde.']);
}

respond(201, ['message' => 'Cuenta creada. Ya puedes iniciar sesión.']);
