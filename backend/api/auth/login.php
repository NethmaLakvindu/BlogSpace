<?php
require_once __DIR__ . '/../../config/helpers.php';
require_once __DIR__ . '/../../config/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    respond(405, ['error' => 'Method not allowed.']);
}

$body     = getBody();
$email    = trim($body['email']    ?? '');
$password = $body['password']      ?? '';

if (!$email || !$password) {
    respond(400, ['error' => 'Email and password are required.']);
}

$db   = getDB();
$stmt = $db->prepare('SELECT id, username, password, role FROM user WHERE email = ?');
$stmt->execute([$email]);
$user = $stmt->fetch();

if (!$user || !password_verify($password, $user['password'])) {
    respond(401, ['error' => 'Invalid email or password.']);
}

// Store user info in session
$_SESSION['user_id']  = $user['id'];
$_SESSION['username'] = $user['username'];
$_SESSION['role']     = $user['role'];

respond(200, [
    'message'  => 'Login successful.',
    'user_id'  => $user['id'],
    'username' => $user['username'],
    'role'     => $user['role'],
]);
