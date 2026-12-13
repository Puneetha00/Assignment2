
<?php

header("Content-Type: application/json");

function response($success, $message, $reference = "") {
    echo json_encode([
        "success" => $success,
        "message" => $message,
        "reference" => $reference
    ]);
    exit;
}

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    response(false, "Invalid request.");
}

// Required fields
$required = [
    "full_name",
    "email",
    "mobile",
    "dob",
    "gender",
    "city",
    "address",
    "position",
    "employment_type",
    "join_date"
];

foreach ($required as $field) {
    if (empty($_POST[$field])) {
        response(false, "Please complete all required fields.");
    }
}

// Validate email
if (!filter_var($_POST["email"], FILTER_VALIDATE_EMAIL)) {
    response(false, "Invalid email address.");
}

// Validate mobile
if (!preg_match("/^[0-9]{10}$/", $_POST["mobile"])) {
    response(false, "Enter a valid 10-digit mobile number.");
}

// Validate skills
if (empty(trim($_POST["skills"] ?? ""))) {
    response(false, "Please add at least one skill.");
}

// Declaration
if (empty($_POST["declaration"])) {
    response(false, "Please accept the declaration.");
}

// Resume validation
if (!isset($_FILES["resume"]) ||
    $_FILES["resume"]["error"] !== UPLOAD_ERR_OK) {
    response(false, "Please upload your resume.");
}

$file = $_FILES["resume"];

if ($file["size"] > 2 * 1024 * 1024) {
    response(false, "Resume must be under 2MB.");
}

$extension = strtolower(
    pathinfo($file["name"], PATHINFO_EXTENSION)
);

if (!in_array($extension, ["pdf", "doc", "docx"])) {
    response(false, "Invalid resume format.");
}

// Generate application ID
$reference = "NS-" . strtoupper(bin2hex(random_bytes(4)));

// Create directories
$uploadDir = __DIR__ . "/uploads";
$dataDir = __DIR__ . "/applications";

if (!is_dir($uploadDir)) {
    mkdir($uploadDir, 0750, true);
}

if (!is_dir($dataDir)) {
    mkdir($dataDir, 0750, true);
}

// Upload resume
$resumeName = $reference . "." . $extension;

if (!move_uploaded_file(
    $file["tmp_name"],
    $uploadDir . "/" . $resumeName
)) {
    response(false, "Resume upload failed.");
}

// Collect application data
$application = [
    "reference" => $reference,
    "submitted_at" => date("Y-m-d H:i:s"),

    "personal" => [
        "name" => $_POST["full_name"],
        "email" => $_POST["email"],
        "mobile" => $_POST["mobile"],
        "dob" => $_POST["dob"],
        "gender" => $_POST["gender"],
        "city" => $_POST["city"],
        "address" => $_POST["address"]
    ],

    "position" => [
        "title" => $_POST["position"],
        "type" => $_POST["employment_type"],
        "salary" => $_POST["salary"] ?? "",
        "joining_date" => $_POST["join_date"],
        "relocate" => $_POST["relocate"] ?? ""
    ],

    "education" => $_POST["education"] ?? [],

    "fresher" => isset($_POST["fresher"]),

    "experience" => $_POST["experience"] ?? [],

    "skills" => $_POST["skills"],

    "portfolio" => $_POST["portfolio"] ?? "",

    "why_hire" => $_POST["why_hire"] ?? "",

    "resume" => $resumeName
];

// Save JSON file
$json = json_encode(
    $application,
    JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES
);

$saved = file_put_contents(
    $dataDir . "/" . $reference . ".json",
    $json,
    LOCK_EX
);

if ($saved === false) {
    response(false, "Unable to save application.");
}

response(
    true,
    "Your application was submitted successfully!",
    $reference
);

?>
