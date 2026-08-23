<?php
require_once __DIR__ . '/../../config/helpers.php';
require_once __DIR__ . '/../../config/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    respond(405, ['error' => 'Method not allowed.']);
}

// Return logged-in user info (used by frontend to check auth state)
if (!empty($_SESSION['user_id'])) {
    respond(200, [
        'logged_in' => true,
        'user_id'   => $_SESSION['user_id'],
        'username'  => $_SESSION['username'],
        'role'      => $_SESSION['role'],
    ]);
} else {
    respond(200, ['logged_in' => false]);
}
