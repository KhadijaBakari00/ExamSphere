<?php
// backend/auth/signup.php
// Registers students, teachers, or admins.
// Matches Login.php response format: { success, role, first_name, id }

header("Content-Type: application/json");
header("Access-Control-Allow-Origin: http://localhost:5173");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(["success" => false, "message" => "Method not allowed."]);
    exit;
}

require_once "../config/db.php";

// ── Parse input ───────────────────────────────────────────────
$data = json_decode(file_get_contents("php://input"), true);

if (!$data) {
    echo json_encode(["success" => false, "message" => "Invalid request."]);
    exit;
}

$first_name       = trim($data['first_name']       ?? '');
$last_name        = trim($data['last_name']        ?? '');
$email            = strtolower(trim($data['email'] ?? ''));
$password         = $data['password']              ?? '';
$confirm_password = $data['confirm_password']      ?? '';
$role             = $data['role']                  ?? '';
$student_number   = $data['student_number']        ?? null;

// ── Validation ────────────────────────────────────────────────
if (!$first_name || !$last_name || !$email || !$password || !$role) {
    echo json_encode(["success" => false, "message" => "All fields are required."]);
    exit;
}

if ($password !== $confirm_password) {
    echo json_encode(["success" => false, "message" => "Passwords do not match."]);
    exit;
}

if (strlen($password) < 8) {
    echo json_encode(["success" => false, "message" => "Password must be at least 8 characters."]);
    exit;
}

// ── CIU email validation ──────────────────────────────────────
$studentEmailRx = '/^[0-9]{8}@student\.ciu\.edu\.tr$/i';
$teacherEmailRx = '/^[a-z0-9._%+\-]+@ciu\.edu\.tr$/i';

if ($role === 'student' && !preg_match($studentEmailRx, $email)) {
    echo json_encode(["success" => false, "message" => "Student email must be in format: 22212345@student.ciu.edu.tr"]);
    exit;
}

if ($role === 'teacher' && !preg_match($teacherEmailRx, $email)) {
    echo json_encode(["success" => false, "message" => "Teacher email must be a CIU staff email: name@ciu.edu.tr"]);
    exit;
}

// Extract student number from email if student
if ($role === 'student') {
    preg_match('/^([0-9]{8})@student\.ciu\.edu\.tr$/i', $email, $matches);
    $student_number = $matches[1] ?? null;
    if (!$student_number) {
        echo json_encode(["success" => false, "message" => "Could not extract student number from email."]);
        exit;
    }
}

// ── Hash password ─────────────────────────────────────────────
$password_hash = password_hash($password, PASSWORD_BCRYPT);

// ── Check email not already registered ────────────────────────
$tables = ['students', 'teachers', 'admins'];
foreach ($tables as $table) {
    $check = $conn->prepare("SELECT email FROM $table WHERE email = ?");
    $check->bind_param("s", $email);
    $check->execute();
    $check->store_result();
    if ($check->num_rows > 0) {
        echo json_encode(["success" => false, "message" => "An account with this email already exists."]);
        exit;
    }
    $check->close();
}

// ── Insert into correct table ─────────────────────────────────
if ($role === 'student') {

    // Check student number not already taken
    $numCheck = $conn->prepare("SELECT student_number FROM students WHERE student_number = ?");
    $numCheck->bind_param("s", $student_number);
    $numCheck->execute();
    $numCheck->store_result();
    if ($numCheck->num_rows > 0) {
        echo json_encode(["success" => false, "message" => "This student number is already registered."]);
        exit;
    }
    $numCheck->close();

    $stmt = $conn->prepare("
        INSERT INTO students (student_number, first_name, last_name, email, password_hash)
        VALUES (?, ?, ?, ?, ?)
    ");
    $stmt->bind_param("sssss", $student_number, $first_name, $last_name, $email, $password_hash);
    $stmt->execute();

    if ($stmt->affected_rows > 0) {
        $new_id = $stmt->insert_id;
        echo json_encode([
            "success"    => true,
            "role"       => "student",
            "first_name" => $first_name,
            "id"         => $new_id,
            "student_number" => $student_number,
            "message"    => "Account created successfully."
        ]);
    } else {
        echo json_encode(["success" => false, "message" => "Could not create account. Please try again."]);
    }

} elseif ($role === 'teacher') {

    $stmt = $conn->prepare("
        INSERT INTO teachers (first_name, last_name, email, password_hash)
        VALUES (?, ?, ?, ?)
    ");
    $stmt->bind_param("ssss", $first_name, $last_name, $email, $password_hash);
    $stmt->execute();

    if ($stmt->affected_rows > 0) {
        $new_id = $stmt->insert_id;
        echo json_encode([
            "success"    => true,
            "role"       => "teacher",
            "first_name" => $first_name,
            "id"         => $new_id,
            "message"    => "Account created successfully."
        ]);
    } else {
        echo json_encode(["success" => false, "message" => "Could not create account. Please try again."]);
    }

} elseif ($role === 'admin') {

    $stmt = $conn->prepare("
        INSERT INTO admins (first_name, last_name, email, password_hash, role)
        VALUES (?, ?, ?, ?, 'admin')
    ");
    $stmt->bind_param("ssss", $first_name, $last_name, $email, $password_hash);
    $stmt->execute();

    if ($stmt->affected_rows > 0) {
        $new_id = $stmt->insert_id;
        echo json_encode([
            "success"    => true,
            "role"       => "admin",
            "first_name" => $first_name,
            "id"         => $new_id,
            "message"    => "Admin account created successfully."
        ]);
    } else {
        echo json_encode(["success" => false, "message" => "Could not create account. Please try again."]);
    }

} else {
    echo json_encode(["success" => false, "message" => "Invalid role."]);
}

$conn->close();
?>
