<?php
// -----------------------------------------------
// Common helper loaded by every API endpoint
// -----------------------------------------------

// Start session on every request
if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

// Set JSON response headers
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Credentials: true');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

// Handle CORS preflight
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

/**
 * Send a JSON response and exit.
 */
function respond(int $status, array $data): void {
    http_response_code($status);
    echo json_encode($data);
    exit;
}

/**
 * Return the current authenticated user_id, or abort with 401.
 */
function requireAuth(): int {
    if (empty($_SESSION['user_id'])) {
        respond(401, ['error' => 'Unauthorized. Please log in.']);
    }
    return (int) $_SESSION['user_id'];
}

/**
 * Decode JSON request body into an array.
 */
function getBody(): array {
    $raw = file_get_contents('php://input');
    return json_decode($raw, true) ?? [];
}
