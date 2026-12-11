<?php

require __DIR__ . '/db.php';

$limit = (int) ($_GET['limit'] ?? 10);
$limit = max(1, min(100, $limit));

$stmt = $pdo->prepare("
    SELECT
        question_id AS id,
        prompt
    FROM deeproute_questions
    ORDER BY RAND()
    LIMIT :limit
");

$stmt->bindValue(':limit', $limit, PDO::PARAM_INT);
$stmt->execute();

echo json_encode(
    $stmt->fetchAll(),
    JSON_UNESCAPED_UNICODE
);
