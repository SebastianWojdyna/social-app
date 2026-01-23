const admin = require("firebase-admin");

const serviceAccountPath = "path/to/social-app-new-xxx.json";
const serviceAccount = require(serviceAccountPath);

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});

async function main() {
  // node send-topic.js "Tytuł" "Treść"
  const title = process.argv[2] || "Planned maintenance";
  const body = process.argv[3] || "There will be planned maintenance today.";

  const message = {
    topic: "all",
    notification: { title, body },
    android: {
      priority: "high",
    },
    // data jest opcjonalna
    data: {
      type: "maintenance",
    },
  };

  const res = await admin.messaging().send(message);
  console.log("✅ Sent, messageId:", res);
}

main().catch((e) => {
  console.error("❌ Send error:", e);
  process.exit(1);
});
