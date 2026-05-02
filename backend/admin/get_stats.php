<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: http://localhost:5173');
require_once '../config/db.php';

$stats = [];

// Total Students
$res = $conn->query("SELECT COUNT(*) AS cnt FROM students");
$stats['total_students'] = (int)$res->fetch_object()->cnt;

// Total Teachers
$res = $conn->query("SELECT COUNT(*) AS cnt FROM teachers");
$stats['total_teachers'] = (int)$res->fetch_object()->cnt;

// Total Admins
$res = $conn->query("SELECT COUNT(*) AS cnt FROM admins");
$stats['total_admins'] = (int)$res->fetch_object()->cnt;

// Total Exams
$res = $conn->query("SELECT COUNT(*) AS cnt FROM exams");
$stats['total_exams'] = (int)$res->fetch_object()->cnt;

// Active Exams (published and not yet ended)
$res = $conn->query("SELECT COUNT(*) AS cnt FROM exams WHERE status = 'published' AND end_time > NOW()");
$stats['active_exams'] = (int)$res->fetch_object()->cnt;

// Exams taken today
$res = $conn->query("SELECT COUNT(*) AS cnt FROM submissions WHERE DATE(submitted_at) = CURDATE()");
$stats['today_submissions'] = (int)$res->fetch_object()->cnt;

// Average score across all submissions
$res = $conn->query("SELECT ROUND(AVG(sub.total_score / total.pts * 100), 1) AS avg_score
    FROM submissions sub
    JOIN (SELECT exam_id, SUM(points) AS pts FROM questions GROUP BY exam_id) total
    ON sub.exam_id = total.exam_id
    WHERE sub.is_submitted = 1");
$stats['average_score'] = (float)($res->fetch_object()->avg_score ?? 0);

// Recent users (last 4)
$users = [];
$res = $conn->query("(SELECT first_name, last_name, 'Student' AS role, created_at FROM students ORDER BY created_at DESC LIMIT 2)
                     UNION ALL
                     (SELECT first_name, last_name, 'Teacher' AS role, created_at FROM teachers ORDER BY created_at DESC LIMIT 2)
                     ORDER BY created_at DESC LIMIT 4");
while ($row = $res->fetch_assoc()) {
    $users[] = [
        'name' => $row['first_name'] . ' ' . $row['last_name'],
        'role' => $row['role'],
        'joined' => date('d M Y', strtotime($row['created_at'])),
        'status' => 'Active'
    ];
}
$stats['recent_users'] = $users;

// Security alerts (dummy for now)
$stats['security_alerts'] = 0;

echo json_encode(['success' => true, 'stats' => $stats]);
$conn->close();