<?php
require_once __DIR__ . '/../../config/helpers.php';
require_once __DIR__ . '/../../config/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    respond(405, ['error' => 'Method not allowed.']);
}

$id = (int) ($_GET['id'] ?? 0);
if (!$id) {
    respond(400, ['error' => 'Blog post ID is required.']);
}

$db   = getDB();
$stmt = $db->prepare(
    'SELECT bp.id, bp.title, bp.content, bp.created_at, bp.updated_at,
            u.id AS user_id, u.username
     FROM blogPost bp
     JOIN user u ON u.id = bp.user_id
     WHERE bp.id = ?'
);
$stmt->execute([$id]);
$post = $stmt->fetch();

if (!$post) {
    respond(404, ['error' => 'Blog post not found.']);
}

respond(200, ['post' => $post]);
