<?php
require_once __DIR__ . '/../../config/helpers.php';
require_once __DIR__ . '/../../config/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    respond(405, ['error' => 'Method not allowed.']);
}

$body    = getBody();
$username = trim($body['username'] ?? '');
$email    = trim($body['email']    ?? '');
$password = $body['password']      ?? '';

// Basic validation
if (!$username || !$email || !$password) {
    respond(400, ['error' => 'Username, email, and password are required.']);
}
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    respond(400, ['error' => 'Invalid email address.']);
}
if (strlen($password) < 6) {
    respond(400, ['error' => 'Password must be at least 6 characters.']);
}
if (strlen($username) < 3 || strlen($username) > 50) {
    respond(400, ['error' => 'Username must be 3–50 characters.']);
}

$db = getDB();

// Check for existing username / email
$stmt = $db->prepare('SELECT id FROM user WHERE username = ? OR email = ?');
$stmt->execute([$username, $email]);
if ($stmt->fetch()) {
    respond(409, ['error' => 'Username or email already in use.']);
}

// Insert user
$hash = password_hash($password, PASSWORD_DEFAULT);
$stmt = $db->prepare('INSERT INTO user (username, email, password) VALUES (?, ?, ?)');
$stmt->execute([$username, $email, $hash]);

respond(201, ['message' => 'Registration successful. You can now log in.']);
