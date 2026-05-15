<?php
require_once __DIR__ . '/../config/db.php';

header('Content-Type: text/plain; charset=utf-8');

echo "=== Profile picture migration ===\n\n";

$alters = [
    'students' => 'ALTER TABLE students ADD COLUMN profile_picture_path VARCHAR(255) NULL',
    'teachers' => 'ALTER TABLE teachers ADD COLUMN profile_picture_path VARCHAR(255) NULL',
    'admins'   => 'ALTER TABLE admins ADD COLUMN profile_picture_path VARCHAR(255) NULL',
];

foreach ($alters as $table => $sql) {
    $check = $conn->query("SHOW COLUMNS FROM $table LIKE 'profile_picture_path'");
    if ($check && $check->num_rows > 0) {
        echo "$table: already has profile_picture_path — skip\n";
        continue;
    }
    if ($conn->query($sql)) {
        echo "$table: column added OK\n";
    } else {
        echo "$table: ERROR — " . $conn->error . "\n";
    }
}

echo "\nDone.\n";
$conn->close();
