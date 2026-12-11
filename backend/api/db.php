<?php

header('Content-Type: application/json; charset=utf-8');

ini_set('display_errors', '0');

try {
    require __DIR__ . '/../../../private/deeproute_db.php';
} catch (Throwable $e) {
    error_log($e->getMessage());

    http_response_code(500);

    echo json_encode([
        'error' => 'Database connection failed'
    ]);

    exit;
}
