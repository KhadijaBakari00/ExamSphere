<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: http://localhost:5173');
require_once '../config/db.php';

$users = [];

// Students
$res = $conn->query("SELECT student_id AS id, first_name, last_name, email, 'Student' AS role, 'Active' AS status, created_at FROM students");
while ($row = $res->fetch_assoc()) {
    $row['name'] = $row['first_name'] . ' ' . $row['last_name'];
    $row['joined'] = date('d M Y', strtotime($row['created_at']));
    $users[] = $row;
}

// Teachers
$res = $conn->query("SELECT teacher_id AS id, first_name, last_name, email, 'Teacher' AS role, 'Active' AS status, created_at FROM teachers");
while ($row = $res->fetch_assoc()) {
    $row['name'] = $row['first_name'] . ' ' . $row['last_name'];
    $row['joined'] = date('d M Y', strtotime($row['created_at']));
    $users[] = $row;
}

// Admins
$res = $conn->query("SELECT admin_id AS id, first_name, last_name, email, 'Admin' AS role, 'Active' AS status, created_at FROM admins");
while ($row = $res->fetch_assoc()) {
    $row['name'] = $row['first_name'] . ' ' . $row['last_name'];
    $row['joined'] = date('d M Y', strtotime($row['created_at']));
    $users[] = $row;
}

echo json_encode($users);
$conn->close();