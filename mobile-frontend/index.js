/**
 * @format
 */
import { AppRegistry } from "react-native";
import App from "./App";
import { name as appName } from "./app.json";

import messaging from "@react-native-firebase/messaging";
import notifee, { AndroidImportance } from "@notifee/react-native";

// ✅ Notifee background event handler – usuwa warning
// (np. kliknięcie w notyfikację, akcje, dismiss itp.)
notifee.onBackgroundEvent(async ({ type, detail }) => {
  // Na start nie musisz nic robić – ważne, że handler istnieje.
  // Jak będziesz chciał, tu można dodać logikę na kliknięcie w notyfikację.
});

async function display(remoteMessage) {
  const channelId = await notifee.createChannel({
    id: "default",
    name: "Default",
    importance: AndroidImportance.HIGH,
  });

  const title =
    remoteMessage?.notification?.title ||
    remoteMessage?.data?.title ||
    "Notification";

  const body =
    remoteMessage?.notification?.body ||
    remoteMessage?.data?.body ||
    "";

  await notifee.displayNotification({
    title,
    body,
    android: {
      channelId,
      pressAction: { id: "default" },
    },
  });
}

// Background handler – MUSI być w index.js
messaging().setBackgroundMessageHandler(async (remoteMessage) => {
  console.log("📩 setBackgroundMessageHandler:", remoteMessage);
  await display(remoteMessage);
});

AppRegistry.registerComponent(appName, () => App);
