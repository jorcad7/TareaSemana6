<?php
declare(strict_types=1);
require_once __DIR__ . '/../bootstrap.php';

requireMethod('GET');
respond(200, ['csrfToken' => createCsrfToken()]);
