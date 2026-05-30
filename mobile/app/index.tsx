import { Redirect } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, View } from "react-native";
import { loadCurrentUser } from "../services/auth";

export default function Index() {
  const [ready, setReady] = useState(false);
  const [loggedIn, setLoggedIn] = useState(false);

  useEffect(() => {
    async function checkAuth() {
      const user = await loadCurrentUser();
      setLoggedIn(Boolean(user));
      setReady(true);
    }

    checkAuth();
  }, []);

  if (!ready) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
        <ActivityIndicator />
      </View>
    );
  }

  return loggedIn ? <Redirect href="/(tabs)/home" /> : <Redirect href="/login" />;
}