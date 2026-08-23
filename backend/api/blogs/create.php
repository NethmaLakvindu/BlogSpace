<?php
require_once __DIR__ . '/../../config/helpers.php';
require_once __DIR__ . '/../../config/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    respond(405, ['error' => 'Method not allowed.']);
}

$userId = requireAuth();
$body   = getBody();
$title   = trim($body['title']   ?? '');
$content = trim($body['content'] ?? '');

if (!$title || !$content) {
    respond(400, ['error' => 'Title and content are required.']);
}

$db   = getDB();
$stmt = $db->prepare('INSERT INTO blogPost (user_id, title, content) VALUES (?, ?, ?)');
$stmt->execute([$userId, $title, $content]);

respond(201, [
    'message' => 'Blog post created.',
    'id'      => (int) $db->lastInsertId(),
]);
