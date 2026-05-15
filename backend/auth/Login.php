<?php
// exam-api/login.php
// Checks students, teachers, and admins tables.
// Returns role so frontend can redirect to the correct dashboard.

header("Access-Control-Allow-Origin: http://localhost:5173");
header("Access-Control-Allow-Headers: Content-Type");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Content-Type: application/json");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { exit(0); }

require_once "../config/db.php";
require_once "../config/profile_picture.php";

// ── Parse input ───────────────────────────────────────────────
$data     = json_decode(file_get_contents("php://input"), true);
$email    = strtolower(trim($data['email']    ?? ''));
$password = $data['password'] ?? '';

if (!$email || !$password) {
    echo json_encode(["success" => false, "message" => "Email and password are required."]);
    exit;
}

// ── Check a single table ──────────────────────────────────────
function checkTable($conn, $table, $email, $password, $role) {
    $id_col = $role . "_id"; // student_id, teacher_id, admin_id

    $stmt = $conn->prepare("SELECT * FROM $table WHERE email = ?");
    $stmt->bind_param("s", $email);
    $stmt->execute();
    $result = $stmt->get_result();

    if ($result->num_rows === 0) return null;

    $user = $result->fetch_assoc();

    if (!password_verify($password, $user['password_hash'])) return null;

    $response = [
        "success"    => true,
        "role"       => $role,
        "first_name" => $user['first_name'],
        "id"         => $user[$id_col],
        "message"    => "Login successful."
    ];

    // Include student number if student
    if ($role === 'student' && isset($user['student_number'])) {
        $response['student_number'] = $user['student_number'];
    }

    if (!empty($user['profile_picture_path'])) {
        $response['profile_picture_url'] = examsphere_profile_picture_url($user['profile_picture_path']);
    }

    return $response;
}

// ── Try all three tables in order ────────────────────────────
$response = checkTable($conn, "admins",   $email, $password, "admin");
if (!$response) $response = checkTable($conn, "teachers", $email, $password, "teacher");
if (!$response) $response = checkTable($conn, "students", $email, $password, "student");

if ($response) {
    echo json_encode($response);
} else {
    echo json_encode(["success" => false, "message" => "Invalid email or password."]);
}

$conn->close();
?>
