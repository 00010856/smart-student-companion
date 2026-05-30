import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { saveCurrentUser } from "../services/auth";

const blue = {
  bg: "#F4F8FF",
  primary: "#2563EB",
  dark: "#0F172A",
  text: "#111827",
  muted: "#64748B",
  border: "#D7E3F8",
  card: "#FFFFFF",
  soft: "#EAF2FF",
};

export default function LoginScreen() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [secure, setSecure] = useState(true);

  async function handleLogin() {
    if (!username.trim() || !password.trim()) {
      Alert.alert("Missing information", "Please enter your university username and password.");
      return;
    }

    await saveCurrentUser({
      username: username.trim(),
      password,
    });

    router.replace("/(tabs)/home");
  }

  return (
    <SafeAreaView style={styles.screen}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={styles.container}
      >
        <View style={styles.hero}>
          <View style={styles.logo}>
            <Ionicons name="calendar-clear-outline" size={34} color="#FFFFFF" />
          </View>

          <Text style={styles.title}>Smart Timetable</Text>
          <Text style={styles.subtitle}>
            Sign in to sync your university schedule.
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.label}>University ID</Text>
          <View style={styles.inputBox}>
            <Ionicons name="person-outline" size={20} color={blue.muted} />
            <TextInput
              value={username}
              onChangeText={setUsername}
              placeholder="Enter your ID"
              placeholderTextColor="#94A3B8"
              autoCapitalize="none"
              style={styles.input}
            />
          </View>

          <Text style={styles.label}>Password</Text>
          <View style={styles.inputBox}>
            <Ionicons name="lock-closed-outline" size={20} color={blue.muted} />
            <TextInput
              value={password}
              onChangeText={setPassword}
              placeholder="Enter your password"
              placeholderTextColor="#94A3B8"
              secureTextEntry={secure}
              style={styles.input}
            />

            <TouchableOpacity onPress={() => setSecure((prev) => !prev)}>
              <Ionicons
                name={secure ? "eye-outline" : "eye-off-outline"}
                size={20}
                color={blue.muted}
              />
            </TouchableOpacity>
          </View>

          <TouchableOpacity style={styles.button} onPress={handleLogin}>
            <Text style={styles.buttonText}>Continue</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.notice}>
          <Ionicons name="shield-checkmark-outline" size={18} color={blue.primary} />
          <Text style={styles.noticeText}>
            Your credentials are saved only on this device and are not stored in the database.
          </Text>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: blue.bg,
  },

  container: {
    flex: 1,
    paddingHorizontal: 24,
    justifyContent: "center",
  },

  hero: {
    alignItems: "center",
    marginBottom: 30,
  },

  logo: {
    width: 76,
    height: 76,
    borderRadius: 26,
    backgroundColor: blue.primary,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
    shadowColor: blue.primary,
    shadowOpacity: 0.25,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
  },

  title: {
    color: blue.dark,
    fontSize: 36,
    fontWeight: "900",
    letterSpacing: -1,
  },

  subtitle: {
    color: blue.muted,
    fontSize: 15,
    fontWeight: "600",
    marginTop: 8,
  },

  card: {
    backgroundColor: blue.card,
    borderRadius: 28,
    padding: 20,
    borderWidth: 1,
    borderColor: blue.border,
  },

  label: {
    color: blue.text,
    fontSize: 13,
    fontWeight: "900",
    marginBottom: 8,
    marginTop: 12,
  },

  inputBox: {
    height: 54,
    backgroundColor: blue.soft,
    borderRadius: 18,
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderWidth: 1,
    borderColor: "#DCEBFF",
  },

  input: {
    flex: 1,
    color: blue.text,
    fontSize: 15,
    fontWeight: "700",
  },

  button: {
    height: 56,
    backgroundColor: blue.primary,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 22,
    shadowColor: blue.primary,
    shadowOpacity: 0.22,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
  },

  buttonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "900",
  },

  notice: {
    marginTop: 18,
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 14,
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    borderWidth: 1,
    borderColor: blue.border,
  },

  noticeText: {
    flex: 1,
    color: blue.muted,
    fontSize: 12,
    lineHeight: 18,
    fontWeight: "600",
  },
});