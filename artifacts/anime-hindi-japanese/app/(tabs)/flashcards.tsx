import React, { useState, useRef, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Platform,
  ScrollView,
  Dimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useLocalSearchParams } from "expo-router";
import { useColors } from "@/hooks/useColors";
import { useApp } from "@/context/AppContext";
import FlipCard from "@/components/FlipCard";
import { VOCABULARY, CATEGORIES } from "@/data/vocabulary";

const { width } = Dimensions.get("window");

export default function FlashcardsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { markCard, flashcardProgress } = useApp();
  const params = useLocalSearchParams<{ category?: string }>();

  const [selectedCategory, setSelectedCategory] = useState<string>(
    params.category ?? "All"
  );
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const slideAnim = useRef(new Animated.Value(0)).current;

  const cards =
    selectedCategory === "All"
      ? VOCABULARY
      : VOCABULARY.filter((c) => c.category === selectedCategory);

  const currentCard = cards[currentIndex];
  const progress = currentIndex / Math.max(cards.length - 1, 1);

  const animateSlide = useCallback(
    (direction: "left" | "right", onComplete: () => void) => {
      const toValue = direction === "left" ? -width : width;
      Animated.sequence([
        Animated.timing(slideAnim, {
          toValue,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start(() => {
        slideAnim.setValue(direction === "left" ? width : -width);
        onComplete();
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }).start();
      });
    },
    [slideAnim]
  );

  const nextCard = useCallback(() => {
    if (currentIndex < cards.length - 1) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
      animateSlide("left", () => {
        setCurrentIndex((i) => i + 1);
        setIsFlipped(false);
      });
    }
  }, [currentIndex, cards.length, animateSlide]);

  const prevCard = useCallback(() => {
    if (currentIndex > 0) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
      animateSlide("right", () => {
        setCurrentIndex((i) => i - 1);
        setIsFlipped(false);
      });
    }
  }, [currentIndex, animateSlide]);

  const markKnown = useCallback(
    (known: boolean) => {
      if (!currentCard) return;
      Haptics.impactAsync(
        known ? Haptics.ImpactFeedbackStyle.Medium : Haptics.ImpactFeedbackStyle.Light
      ).catch(() => {});
      markCard(currentCard.id, known);
      nextCard();
    },
    [currentCard, markCard, nextCard]
  );

  const topPadding = Platform.OS === "web" ? 67 : insets.top;

  if (!currentCard) {
    return (
      <View
        style={[
          styles.emptyContainer,
          {
            backgroundColor: colors.background,
            paddingTop: topPadding + 16,
          },
        ]}
      >
        <MaterialCommunityIcons name="cards" size={64} color={colors.muted} />
        <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
          No cards in this category
        </Text>
      </View>
    );
  }

  const isKnown = flashcardProgress[currentCard.id]?.known;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topPadding + 8 }]}>
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>
          Flashcards
        </Text>
        <Text style={[styles.counter, { color: colors.mutedForeground }]}>
          {currentIndex + 1} / {cards.length}
        </Text>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.categoriesRow}
        style={styles.categoriesScroll}
      >
        {["All", ...CATEGORIES].map((cat) => (
          <TouchableOpacity
            key={cat}
            onPress={() => {
              setSelectedCategory(cat);
              setCurrentIndex(0);
              setIsFlipped(false);
            }}
            style={[
              styles.catChip,
              selectedCategory === cat
                ? { backgroundColor: colors.primary }
                : { backgroundColor: colors.secondary, borderColor: colors.border },
            ]}
          >
            <Text
              style={[
                styles.catChipText,
                { color: selectedCategory === cat ? "#fff" : colors.mutedForeground },
              ]}
            >
              {cat}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <View
        style={[
          styles.progressBar,
          { backgroundColor: colors.muted },
        ]}
      >
        <Animated.View
          style={[
            styles.progressFill,
            {
              backgroundColor: colors.primary,
              width: `${progress * 100}%`,
            },
          ]}
        />
      </View>

      <Animated.View
        style={[styles.cardArea, { transform: [{ translateX: slideAnim }] }]}
      >
        <FlipCard
          card={currentCard}
          isFlipped={isFlipped}
          onFlip={() => setIsFlipped((f) => !f)}
        />
      </Animated.View>

      {isKnown !== undefined && (
        <View
          style={[
            styles.knownBadge,
            { backgroundColor: isKnown ? "#4caf50" + "22" : "#f44336" + "22" },
          ]}
        >
          <MaterialCommunityIcons
            name={isKnown ? "check-circle" : "close-circle"}
            size={16}
            color={isKnown ? "#4caf50" : "#f44336"}
          />
          <Text
            style={[
              styles.knownText,
              { color: isKnown ? "#4caf50" : "#f44336" },
            ]}
          >
            {isKnown ? "Known" : "Still learning"}
          </Text>
        </View>
      )}

      <View style={styles.actions}>
        <TouchableOpacity
          onPress={() => markKnown(false)}
          style={[styles.actionBtn, styles.notKnownBtn]}
          activeOpacity={0.8}
        >
          <Ionicons name="close" size={24} color="#fff" />
        </TouchableOpacity>

        <View style={styles.navBtns}>
          <TouchableOpacity
            onPress={prevCard}
            disabled={currentIndex === 0}
            style={[
              styles.navBtn,
              {
                backgroundColor: colors.secondary,
                opacity: currentIndex === 0 ? 0.3 : 1,
              },
            ]}
            activeOpacity={0.8}
          >
            <Ionicons name="chevron-back" size={24} color={colors.foreground} />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={nextCard}
            disabled={currentIndex === cards.length - 1}
            style={[
              styles.navBtn,
              {
                backgroundColor: colors.secondary,
                opacity: currentIndex === cards.length - 1 ? 0.3 : 1,
              },
            ]}
            activeOpacity={0.8}
          >
            <Ionicons name="chevron-forward" size={24} color={colors.foreground} />
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          onPress={() => markKnown(true)}
          style={[styles.actionBtn, styles.knownBtn]}
          activeOpacity={0.8}
        >
          <Ionicons name="checkmark" size={24} color="#fff" />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  emptyContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 16,
  },
  emptyText: { fontSize: 16 },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 24,
    paddingBottom: 12,
  },
  headerTitle: { fontSize: 24, fontWeight: "700" },
  counter: { fontSize: 14, fontWeight: "600" },
  categoriesScroll: { maxHeight: 48 },
  categoriesRow: {
    paddingHorizontal: 20,
    gap: 8,
    alignItems: "center",
  },
  catChip: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
  },
  catChipText: { fontSize: 13, fontWeight: "600" },
  progressBar: {
    height: 4,
    borderRadius: 2,
    marginHorizontal: 24,
    marginVertical: 16,
  },
  progressFill: {
    height: 4,
    borderRadius: 2,
  },
  cardArea: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  knownBadge: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    marginBottom: 8,
  },
  knownText: { fontSize: 13, fontWeight: "600" },
  actions: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 16,
    paddingHorizontal: 24,
    paddingBottom: 100,
    paddingTop: 8,
  },
  actionBtn: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: "center",
    alignItems: "center",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  notKnownBtn: {
    backgroundColor: "#f44336",
    shadowColor: "#f44336",
  },
  knownBtn: {
    backgroundColor: "#4caf50",
    shadowColor: "#4caf50",
  },
  navBtns: { flexDirection: "row", gap: 10 },
  navBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
  },
});
