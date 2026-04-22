<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, DELETE');
header('Access-Control-Allow-Headers: Content-Type');

$db_path = __DIR__ . '/data/qr_history.sqlite';

// Ensure data directory exists
if (!is_dir(__DIR__ . '/data')) {
    mkdir(__DIR__ . '/data', 0755, true);
}

try {
    $db = new PDO('sqlite:' . $db_path);
    $db->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);

    // Create table if not exists
    $db->exec("CREATE TABLE IF NOT EXISTS qr_history (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        content TEXT NOT NULL,
        type TEXT NOT NULL DEFAULT 'text',
        color TEXT NOT NULL DEFAULT '#000000',
        bg_color TEXT NOT NULL DEFAULT '#ffffff',
        size INTEGER NOT NULL DEFAULT 300,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )");
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Database connection failed: ' . $e->getMessage()]);
    exit;
}

$method = $_SERVER['REQUEST_METHOD'];
$action = $_GET['action'] ?? '';

switch ($method) {
    case 'GET':
        if ($action === 'history') {
            $search = $_GET['search'] ?? '';
            $type   = $_GET['type']   ?? '';
            $limit  = (int)($_GET['limit']  ?? 50);
            $offset = (int)($_GET['offset'] ?? 0);

            $sql    = "SELECT * FROM qr_history WHERE 1=1";
            $params = [];

            if ($search) {
                $sql .= " AND (title LIKE :search OR content LIKE :search)";
                $params[':search'] = "%$search%";
            }
            if ($type) {
                $sql .= " AND type = :type";
                $params[':type'] = $type;
            }

            $countSql = str_replace("SELECT *", "SELECT COUNT(*)", $sql);
            $countStmt = $db->prepare($countSql);
            $countStmt->execute($params);
            $total = $countStmt->fetchColumn();

            $sql .= " ORDER BY created_at DESC LIMIT :limit OFFSET :offset";
            $stmt = $db->prepare($sql);
            foreach ($params as $k => $v) {
                $stmt->bindValue($k, $v);
            }
            $stmt->bindValue(':limit',  $limit,  PDO::PARAM_INT);
            $stmt->bindValue(':offset', $offset, PDO::PARAM_INT);
            $stmt->execute();

            echo json_encode([
                'success' => true,
                'data'    => $stmt->fetchAll(PDO::FETCH_ASSOC),
                'total'   => (int)$total,
            ]);
        } elseif ($action === 'stats') {
            $total   = $db->query("SELECT COUNT(*) FROM qr_history")->fetchColumn();
            $byType  = $db->query("SELECT type, COUNT(*) as count FROM qr_history GROUP BY type")->fetchAll(PDO::FETCH_ASSOC);
            $today   = $db->query("SELECT COUNT(*) FROM qr_history WHERE DATE(created_at) = DATE('now')")->fetchColumn();
            $thisWeek= $db->query("SELECT COUNT(*) FROM qr_history WHERE created_at >= DATE('now', '-7 days')")->fetchColumn();
            echo json_encode([
                'success'  => true,
                'total'    => (int)$total,
                'today'    => (int)$today,
                'this_week'=> (int)$thisWeek,
                'by_type'  => $byType,
            ]);
        } else {
            echo json_encode(['error' => 'Unknown action']);
        }
        break;

    case 'POST':
        $input = json_decode(file_get_contents('php://input'), true);
        if (!$input || empty($input['content'])) {
            http_response_code(400);
            echo json_encode(['error' => 'Content is required']);
            break;
        }

        $title    = trim($input['title']    ?? 'Sin título');
        $content  = trim($input['content']);
        $type     = $input['type']     ?? 'text';
        $color    = $input['color']    ?? '#000000';
        $bg_color = $input['bg_color'] ?? '#ffffff';
        $size     = (int)($input['size'] ?? 300);

        if (empty($title)) $title = substr($content, 0, 40);

        $stmt = $db->prepare("INSERT INTO qr_history (title, content, type, color, bg_color, size) VALUES (:title, :content, :type, :color, :bg_color, :size)");
        $stmt->execute([
            ':title'    => $title,
            ':content'  => $content,
            ':type'     => $type,
            ':color'    => $color,
            ':bg_color' => $bg_color,
            ':size'     => $size,
        ]);

        $id   = $db->lastInsertId();
        $item = $db->query("SELECT * FROM qr_history WHERE id = $id")->fetch(PDO::FETCH_ASSOC);
        echo json_encode(['success' => true, 'data' => $item]);
        break;

    case 'DELETE':
        $id = (int)($_GET['id'] ?? 0);
        if ($id) {
            $db->exec("DELETE FROM qr_history WHERE id = $id");
            echo json_encode(['success' => true]);
        } else {
            // Delete all
            $db->exec("DELETE FROM qr_history");
            echo json_encode(['success' => true, 'message' => 'All records deleted']);
        }
        break;

    default:
        http_response_code(405);
        echo json_encode(['error' => 'Method not allowed']);
}
