<?php
header("Content-Type: application/json");

// Include database connection
require_once "../config/db.php";

// Get JSON input
$data = json_decode(file_get_contents("php://input"), true);

$email = strtolower(trim($data['email']));
$password = $data['password'];

// Function to check login
function checkUser($conn, $table, $email, $password, $role) {

    $query = "SELECT * FROM $table WHERE email = ?";
    $stmt = $conn->prepare($query);
    $stmt->bind_param("s", $email);
    $stmt->execute();

    $result = $stmt->get_result();

    if ($result->num_rows > 0) {

        $user = $result->fetch_assoc();

        // Verify password
        if (password_verify($password, $user['password_hash'])) {

            return [
                "success" => true,
                "role" => $role,
                "first_name" => $user['first_name'],
                "id" => $user[$role . "_id"]
            ];
        }
    }

    return null;
}

// Check admins first
$response = checkUser($conn, "admins", $email, $password, "admin");

// Then teachers
if (!$response) {
    $response = checkUser($conn, "teachers", $email, $password, "teacher");
}

// Then students
if (!$response) {
    $response = checkUser($conn, "students", $email, $password, "student");
}

// Send response
if ($response) {
    echo json_encode($response);
} else {
    echo json_encode([
        "success" => false,
        "message" => "Invalid email or password."
    ]);
}
?>