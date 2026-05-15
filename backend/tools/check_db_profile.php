<?php
require_once __DIR__ . '/../config/db.php';

header('Content-Type: text/plain; charset=utf-8');

echo "=== ExamSphere DB check ===\n\n";

$tables = [];
$res = $conn->query('SHOW TABLES');
if (!$res) {
    echo "ERROR: " . $conn->error . "\n";
    exit(1);
}
while ($row = $res->fetch_array()) {
    $tables[] = $row[0];
}
echo "Tables (" . count($tables) . "): " . implode(', ', $tables) . "\n\n";

foreach (['students', 'teachers', 'admins'] as $table) {
    if (!in_array($table, $tables, true)) {
        echo "$table: MISSING TABLE\n";
        continue;
    }
    $cols = [];
    $d = $conn->query("DESCRIBE $table");
    while ($c = $d->fetch_assoc()) {
        $cols[] = $c['Field'];
    }
    $has = in_array('profile_picture_path', $cols, true) ? 'YES' : 'NO';
    echo "$table.profile_picture_path: $has\n";
}

$conn->close();
