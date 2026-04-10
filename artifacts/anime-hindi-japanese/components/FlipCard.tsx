import React, { useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Dimensions,
} from "react-native";
import { useColors } from "@/hooks/useColors";
import type { VocabCard } from "@/data/vocabulary";

const { width } = Dimensions.get("window");
const CARD_WIDTH = width - 48;
const CARD_HEIGHT = 220;

interface FlipCardProps {
  card: VocabCard;
  isFlipped: boolean;
  onFlip: () => void;
}

export default function FlipCard({ card, isFlipped, onFlip }: FlipCardProps) {
  const colors = useColors();
  const flipAnim = useRef(new Animated.Value(0)).current;
  const prevFlipped = useRef(isFlipped);

  React.useEffect(() => {
    if (prevFlipped.current !== isFlipped) {
      Animated.spring(flipAnim, {
        toValue: isFlipped ? 1 : 0,
        useNativeDriver: true,
        friction: 8,
        tension: 60,
      }).start();
      prevFlipped.current = isFlipped;
    }
  }, [isFlipped, flipAnim]);

  const frontRotate = flipAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "180deg"],
  });

  const backRotate = flipAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["180deg", "360deg"],
  });

  const frontOpacity = flipAnim.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [1, 0, 0],
  });

  const backOpacity = flipAnim.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0, 0, 1],
  });

  return (
    <TouchableOpacity onPress={onFlip} activeOpacity={0.95}>
      <View style={[styles.container, { width: CARD_WIDTH, height: CARD_HEIGHT }]}>
        <Animated.View
          style={[
            styles.card,
            styles.front,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
              transform: [{ rotateY: frontRotate }],
              opacity: frontOpacity,
            },
          ]}
        >
          <View style={[styles.categoryBadge, { backgroundColor: colors.primary + "22" }]}>
            <Text style={[styles.categoryText, { color: colors.primary }]}>
              {card.category}
            </Text>
          </View>
          <Text style={[styles.hindiText, { color: colors.foreground }]}>{card.hindi}</Text>
          <Text style={[styles.meaningText, { color: colors.mutedForeground }]}>{card.meaning}</Text>
          <Text style={[styles.tapHint, { color: colors.mutedForeground + "88" }]}>
            Tap to reveal
          </Text>
        </Animated.View>

        <Animated.View
          style={[
            styles.card,
            styles.back,
            {
              backgroundColor: colors.primary,
              borderColor: colors.accent,
              transform: [{ rotateY: backRotate }],
              opacity: backOpacity,
            },
          ]}
        >
          <Text style={styles.japaneseText}>{card.japanese}</Text>
          <Text style={styles.hiraganaText}>{card.hiragana}</Text>
          <Text style={styles.romajiText}>{card.romaji}</Text>
          {card.exampleJapanese && (
            <Text style={styles.exampleText}>{card.exampleJapanese}</Text>
          )}
        </Animated.View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    alignSelf: "center",
  },
  card: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 20,
    borderWidth: 1.5,
    padding: 24,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#e91e8c",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 8,
    backfaceVisibility: "hidden",
  },
  front: {},
  back: {},
  categoryBadge: {
    position: "absolute",
    top: 16,
    right: 16,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
  },
  categoryText: {
    fontSize: 11,
    fontWeight: "600",
  },
  hindiText: {
    fontSize: 40,
    fontWeight: "700",
    marginBottom: 8,
    textAlign: "center",
  },
  meaningText: {
    fontSize: 16,
    marginBottom: 8,
  },
  tapHint: {
    position: "absolute",
    bottom: 16,
    fontSize: 12,
  },
  japaneseText: {
    fontSize: 36,
    fontWeight: "700",
    color: "#ffffff",
    textAlign: "center",
    marginBottom: 8,
  },
  hiraganaText: {
    fontSize: 20,
    color: "#ffffffcc",
    marginBottom: 4,
  },
  romajiText: {
    fontSize: 16,
    color: "#ffffffaa",
    marginBottom: 8,
  },
  exampleText: {
    fontSize: 13,
    color: "#ffffffbb",
    textAlign: "center",
    paddingHorizontal: 12,
    marginTop: 8,
    fontStyle: "italic",
  },
});
