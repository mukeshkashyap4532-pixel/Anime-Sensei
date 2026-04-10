import React, { useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Image,
  ActivityIndicator,
} from "react-native";
import { useColors } from "@/hooks/useColors";

interface MascotMessageProps {
  message: string;
  isLoading?: boolean;
  style?: object;
}

export default function MascotMessage({
  message,
  isLoading = false,
  style,
}: MascotMessageProps) {
  const colors = useColors();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const bounceAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.spring(bounceAnim, {
        toValue: 1,
        friction: 6,
        tension: 50,
        useNativeDriver: true,
      }),
    ]).start();
  }, [message]);

  return (
    <Animated.View
      style={[
        styles.container,
        {
          opacity: fadeAnim,
          transform: [{ scale: bounceAnim }],
        },
        style,
      ]}
    >
      <Image
        source={require("@/assets/images/ai-mascot.png")}
        style={styles.mascot}
        resizeMode="contain"
      />
      <View
        style={[
          styles.bubble,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
      >
        {isLoading ? (
          <ActivityIndicator size="small" color={colors.primary} />
        ) : (
          <Text style={[styles.message, { color: colors.foreground }]}>
            {message}
          </Text>
        )}
        <View style={[styles.tail, { borderTopColor: colors.card }]} />
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "flex-end",
    paddingHorizontal: 16,
    gap: 8,
  },
  mascot: {
    width: 60,
    height: 60,
    borderRadius: 30,
  },
  bubble: {
    flex: 1,
    borderRadius: 16,
    borderWidth: 1.5,
    padding: 12,
    shadowColor: "#e91e8c",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
    position: "relative",
  },
  message: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: "500",
  },
  tail: {
    position: "absolute",
    left: -10,
    bottom: 16,
    width: 0,
    height: 0,
    borderTopWidth: 8,
    borderTopColor: "transparent",
    borderRightWidth: 10,
    borderRightColor: "transparent",
    borderBottomWidth: 8,
    borderBottomColor: "transparent",
  },
});
