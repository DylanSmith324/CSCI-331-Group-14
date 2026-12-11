<?php

require __DIR__ . '/db.php';

$search = trim($_GET['q'] ?? '');

if (strlen($search) < 2) {
    echo json_encode([]);
    exit;
}

$stmt = $pdo->prepare("
    SELECT DISTINCT name
    FROM deeproute_players
    WHERE name LIKE :search
    ORDER BY name
    LIMIT 20
");

$stmt->execute([
    ':search' => '%' . $search . '%'
]);

echo json_encode(
    $stmt->fetchAll(PDO::FETCH_COLUMN),
    JSON_UNESCAPED_UNICODE
);
