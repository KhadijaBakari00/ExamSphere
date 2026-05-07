<?php
header("Content-Type: application/json");
header("Access-Control-Allow-Origin: http://localhost:5173");
header("Access-Control-Allow-Headers: Content-Type");
header("Access-Control-Allow-Methods: POST, OPTIONS");

if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    exit;
}

require_once "../config/db.php";

$data = json_decode(file_get_contents("php://input"), true);

$email = trim($data["email"] ?? "");
$password = $data["password"] ?? "";

if ($email === "" || $password === "") {
    echo json_encode([
        "success" => false,
        "message" => "Email and password are required"
    ]);
    exit;
}

$stmt = $conn->prepare("
    SELECT admin_id, first_name, last_name, email, password_hash, role
    FROM admins
    WHERE email = ?
    LIMIT 1
");

$stmt->bind_param("s", $email);
$stmt->execute();

$result = $stmt->get_result();

if ($result->num_rows === 0) {
    echo json_encode([
        "success" => false,
        "message" => "Invalid admin email or password"
    ]);
    exit;
}

$admin = $result->fetch_assoc();

if (!password_verify($password, $admin["password_hash"])) {
    echo json_encode([
        "success" => false,
        "message" => "Invalid admin email or password"
    ]);
    exit;
}

echo json_encode([
    "success" => true,
    "message" => "Admin login successful",
    "user" => [
        "id" => $admin["admin_id"],
        "first_name" => $admin["first_name"],
        "last_name" => $admin["last_name"],
        "email" => $admin["email"],
        "role" => "admin"
    ]
]);

$stmt->close();
$conn->close();
?>