<?php
require_once __DIR__ . '/../../config/helpers.php';
require_once __DIR__ . '/../../config/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'DELETE') {
    respond(405, ['error' => 'Method not allowed.']);
}

$userId = requireAuth();
$id     = (int) ($_GET['id'] ?? 0);

if (!$id) {
    respond(400, ['error' => 'Blog post ID is required.']);
}

$db   = getDB();

// Verify ownership
$stmt = $db->prepare('SELECT user_id FROM blogPost WHERE id = ?');
$stmt->execute([$id]);
$post = $stmt->fetch();

if (!$post) {
    respond(404, ['error' => 'Blog post not found.']);
}
if ((int) $post['user_id'] !== $userId) {
    respond(403, ['error' => 'Forbidden. You can only delete your own posts.']);
}

$stmt = $db->prepare('DELETE FROM blogPost WHERE id = ?');
$stmt->execute([$id]);

respond(200, ['message' => 'Blog post deleted.']);
