<?php

require __DIR__ . '/db.php';

$questionId = (int)($_POST['question_id'] ?? 0);
$player = trim($_POST['player'] ?? '');

if ($questionId <= 0 || $player === '') {
    http_response_code(400);

    echo json_encode([
        'error' => 'Missing question ID or player name'
    ]);

    exit;
}

$stmt = $pdo->prepare("
    SELECT p.name, a.yards
    FROM deeproute_answers a
    JOIN deeproute_players p
        ON a.player_id = p.player_id
    WHERE a.question_id = :question_id
        AND LOWER(p.name) = LOWER(:player)
    ORDER BY a.yards DESC
    LIMIT 1
");

$stmt->execute([
    ':question_id' => $questionId,
    ':player' => $player
]);

$answer = $stmt->fetch();

echo json_encode([
    'correct' => $answer !== false,
    'player' => $answer ? $answer['name'] : $player,
    'yards' => $answer ? (int)$answer['yards'] : 0
], JSON_UNESCAPED_UNICODE);
