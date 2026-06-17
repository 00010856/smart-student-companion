import { Ionicons } from "@expo/vector-icons";
import { useEffect, useMemo, useRef } from "react";
import { Animated, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNotificationsContext } from "../contexts/NotificationsContext";
import { useColors } from "../styles/colors";
import { radius } from "../styles/radius";

const TYPE_ICONS: Record<string, keyof typeof Ionicons.glyphMap> = {
  new_event:    "calendar-outline",
  event_update: "create-outline",
  removed:      "close-circle-outline",
  reminder:     "alarm-outline",
};

const TYPE_COLORS: Record<string, string> = {
  new_event:    "#22C55E",
  event_update: "#2563EB",
  removed:      "#EF4444",
  reminder:     "#F59E0B",
};

export default function InAppNotificationBanner() {
  const { bannerNotification, dismissBanner } = useNotificationsContext();
  const insets = useSafeAreaInsets();
  const colors = useColors();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const translateY = useRef(new Animated.Value(-160)).current;
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!bannerNotification) return;

    if (timerRef.current) clearTimeout(timerRef.current);

    translateY.setValue(-160);
    Animated.spring(translateY, {
      toValue: 0,
      useNativeDriver: true,
      tension: 70,
      friction: 11,
    }).start();

    timerRef.current = setTimeout(() => slideOut(), 4000);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [bannerNotification]);

  function slideOut() {
    if (timerRef.current) clearTimeout(timerRef.current);
    Animated.timing(translateY, {
      toValue: -160,
      duration: 280,
      useNativeDriver: true,
    }).start(() => dismissBanner());
  }

  if (!bannerNotification) return null;

  const iconName = TYPE_ICONS[bannerNotification.type] ?? "notifications-outline";
  const iconColor = TYPE_COLORS[bannerNotification.type] ?? colors.blue;

  return (
    <Animated.View
      style={[
        styles.wrapper,
        { top: insets.top + 10, transform: [{ translateY }] },
      ]}
    >
      <TouchableOpacity
        style={styles.banner}
        onPress={slideOut}
        activeOpacity={0.92}
      >
        <View style={[styles.iconWrap, { backgroundColor: iconColor + "22" }]}>
          <Ionicons name={iconName} size={20} color={iconColor} />
        </View>

        <View style={styles.body}>
          <Text style={styles.title}>New notification</Text>
          <Text style={styles.message} numberOfLines={2}>
            {bannerNotification.message}
          </Text>
        </View>

        <Ionicons name="close" size={18} color={colors.muted} />
      </TouchableOpacity>
    </Animated.View>
  );
}

function makeStyles(colors: ReturnType<typeof useColors>) {
  return StyleSheet.create({
    wrapper: {
      position: "absolute",
      left: 16,
      right: 16,
      zIndex: 999,
    },
    banner: {
      backgroundColor: colors.card,
      borderRadius: radius.lg,
      padding: 14,
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
      borderWidth: 1,
      borderColor: colors.border,
      shadowColor: "#000",
      shadowOpacity: 0.12,
      shadowRadius: 16,
      shadowOffset: { width: 0, height: 6 },
      elevation: 8,
    },
    iconWrap: {
      width: 40,
      height: 40,
      borderRadius: radius.md,
      alignItems: "center",
      justifyContent: "center",
    },
    body: { flex: 1 },
    title: {
      fontSize: 13,
      fontWeight: "900",
      color: colors.text,
    },
    message: {
      fontSize: 13,
      color: colors.muted,
      marginTop: 2,
      lineHeight: 18,
    },
  });
}