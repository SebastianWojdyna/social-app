import { Platform, PermissionsAndroid } from "react-native";
import messaging from "@react-native-firebase/messaging";
import notifee, { AndroidImportance } from "@notifee/react-native";
import firebase from "@react-native-firebase/app";

/**
 * Broadcast:
 * - permission
 * - token + projekt (logujemy!)
 * - subscribe do topic "all" (logujemy!)
 * - foreground -> notifee
 */
export async function initFcmBroadcast() {
  console.log("🔔 initFcmBroadcast: start");

  // 1) Sprawdź z jakiego Firebase projektu faktycznie korzysta appka
  try {
    const app0 = firebase.apps?.[0];
    console.log("🔥 Firebase options:", app0?.options);
    // Najważniejsze pola:
    // projectId, messagingSenderId (to musi być z Twojego social-app-new-f63ab)
  } catch (e) {
    console.log("❌ Firebase options error:", e?.message || e);
  }

  // 2) Android 13+ runtime permission
  if (Platform.OS === "android" && Platform.Version >= 33) {
    const granted = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS
    );
    console.log("🔐 POST_NOTIFICATIONS:", granted);

    if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
      console.log("⛔ Permission denied -> no notifications");
      return;
    }
  }

  // 3) Rejestracja urządzenia do FCM
  try {
    await messaging().registerDeviceForRemoteMessages();
    console.log("✅ registerDeviceForRemoteMessages OK");
  } catch (e) {
    console.log("❌ registerDeviceForRemoteMessages error:", e?.message || e);
    return;
  }

  // 4) Pobierz token (to jest najważniejszy test)
  try {
    const token = await messaging().getToken();
    console.log("✅ FCM TOKEN:", token);
  } catch (e) {
    console.log("❌ getToken error:", e?.message || e);
  }

  // 5) Subskrypcja topic "all" (logujemy błąd jeśli jest)
  try {
    await messaging().subscribeToTopic("all");
    console.log("✅ subscribeToTopic('all') OK");
  } catch (e) {
    console.log("❌ subscribeToTopic error:", e?.message || e);
  }

  // 6) Kanał Notifee (dla foreground)
  const channelId = await notifee.createChannel({
    id: "default",
    name: "Default",
    importance: AndroidImportance.HIGH,
  });
  console.log("✅ notifee channel:", channelId);

  // 7) Foreground handler
  messaging().onMessage(async (remoteMessage) => {
    console.log("📩 onMessage (foreground):", remoteMessage);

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
  });

  console.log("🔔 initFcmBroadcast: done");
}
