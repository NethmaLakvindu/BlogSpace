<?php
require_once __DIR__ . '/../../config/helpers.php';
require_once __DIR__ . '/../../config/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    respond(405, ['error' => 'Method not allowed.']);
}

$db   = getDB();
$stmt = $db->query(
    'SELECT bp.id, bp.title, bp.content, bp.created_at, bp.updated_at,
            u.id AS user_id, u.username
     FROM blogPost bp
     JOIN user u ON u.id = bp.user_id
     ORDER BY bp.created_at DESC'
);
$posts = $stmt->fetchAll();

respond(200, ['posts' => $posts]);
