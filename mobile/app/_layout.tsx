import * as Notifications from "expo-notifications";
import { Stack } from "expo-router";
import { useEffect } from "react";
import { ThemeProvider } from "../contexts/ThemeContext";

// Show notification banners even when the app is open
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export default function Layout() {
  useEffect(() => {
    try {
      const sub = Notifications.addNotificationResponseReceivedListener(() => {
        // tapping notification opens the app — navigation handled by Expo Go default behaviour
      });
      return () => sub.remove();
    } catch {
      // expo-notifications not fully supported in Expo Go
    }
  }, []);

  return (
    <ThemeProvider>
      <Stack
        screenOptions={{
          headerShown: false,
        }}
      />
    </ThemeProvider>
  );
}
