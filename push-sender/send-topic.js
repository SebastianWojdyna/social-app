const admin = require("firebase-admin");

const serviceAccountPath = "C:/Users/48783/Downloads/social-app-new-f63ab-3d8ae0a0161a.json";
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
    // data jest opcjonalne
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
