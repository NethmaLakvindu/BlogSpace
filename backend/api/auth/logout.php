<?php
require_once __DIR__ . '/../../config/helpers.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    respond(405, ['error' => 'Method not allowed.']);
}

$_SESSION = [];
session_destroy();

respond(200, ['message' => 'Logged out successfully.']);
