import React, { useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Platform,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";
import { useApp } from "@/context/AppContext";
import SakuraBg from "@/components/SakuraBg";
import { VOCABULARY, CATEGORIES } from "@/data/vocabulary";

const MODULES = [
  {
    id: "flashcards",
    title: "Flashcards",
    subtitle: "Flip & learn vocab",
    icon: "cards" as const,
    route: "/(tabs)/flashcards" as const,
    gradient: ["#e91e8c", "#c2185b"] as [string, string],
  },
  {
    id: "quiz",
    title: "Vocab Test",
    subtitle: "Test your knowledge",
    icon: "pencil-box" as const,
    route: "/(tabs)/quiz" as const,
    gradient: ["#9c27b0", "#6a0080"] as [string, string],
  },
  {
    id: "grammar",
    title: "Grammar Guide",
    subtitle: "Learn structure",
    icon: "book-open-variant" as const,
    route: "/(tabs)/grammar" as const,
    gradient: ["#ff6b9d", "#e91e8c"] as [string, string],
  },
  {
    id: "notes",
    title: "Reading Notes",
    subtitle: "Save your notes",
    icon: "notebook" as const,
    route: "/(tabs)/notes" as const,
    gradient: ["#ff9800", "#e65100"] as [string, string],
  },
  {
    id: "ai",
    title: "AI Sensei",
    subtitle: "Ask anything",
    icon: "robot" as const,
    route: "/(tabs)/ai" as const,
    gradient: ["#00bcd4", "#006064"] as [string, string],
  },
];

export default function HomeScreen() {
  const colors = useColors();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { loadData, flashcardProgress, quizScores } = useApp();

  useEffect(() => {
    loadData();
  }, [loadData]);

  const knownCount = Object.values(flashcardProgress).filter((p) => p.known).length;
  const totalCards = VOCABULARY.length;
  const latestScore =
    quizScores.length > 0
      ? Math.round((quizScores[0].score / quizScores[0].total) * 100)
      : null;

  const topPadding = Platform.OS === "web" ? 67 : insets.top;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <SakuraBg />
      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          {
            paddingTop: topPadding + 16,
            paddingBottom: (Platform.OS === "web" ? 34 : insets.bottom) + 100,
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View>
            <Text style={[styles.greeting, { color: colors.mutedForeground }]}>
              いらっしゃいませ！
            </Text>
            <Text style={[styles.title, { color: colors.foreground }]}>
              Nihongo Dojo
            </Text>
            <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
              Hindi → Japanese
            </Text>
          </View>
          <Image
            source={require("@/assets/images/ai-mascot.png")}
            style={styles.mascotSmall}
            resizeMode="contain"
          />
        </View>

        <View
          style={[
            styles.statsRow,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <View style={styles.statItem}>
            <Text style={[styles.statNumber, { color: colors.primary }]}>
              {knownCount}
            </Text>
            <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>
              Cards Known
            </Text>
          </View>
          <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
          <View style={styles.statItem}>
            <Text style={[styles.statNumber, { color: colors.primary }]}>
              {totalCards}
            </Text>
            <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>
              Total Vocab
            </Text>
          </View>
          <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
          <View style={styles.statItem}>
            <Text style={[styles.statNumber, { color: colors.primary }]}>
              {latestScore !== null ? `${latestScore}%` : "—"}
            </Text>
            <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>
              Last Score
            </Text>
          </View>
        </View>

        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
          Modules
        </Text>

        <View style={styles.grid}>
          {MODULES.map((mod) => (
            <TouchableOpacity
              key={mod.id}
              onPress={() => router.push(mod.route)}
              activeOpacity={0.85}
              style={styles.moduleCardWrapper}
            >
              <LinearGradient
                colors={mod.gradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.moduleCard}
              >
                <MaterialCommunityIcons name={mod.icon} size={32} color="#fff" />
                <Text style={styles.moduleName}>{mod.title}</Text>
                <Text style={styles.moduleSubtitle}>{mod.subtitle}</Text>
              </LinearGradient>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
          Categories
        </Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoriesRow}
        >
          {CATEGORIES.map((cat) => (
            <TouchableOpacity
              key={cat}
              onPress={() =>
                router.push({
                  pathname: "/(tabs)/flashcards",
                  params: { category: cat },
                })
              }
              activeOpacity={0.8}
              style={[
                styles.categoryChip,
                { backgroundColor: colors.secondary, borderColor: colors.border },
              ]}
            >
              <Text style={[styles.categoryChipText, { color: colors.primary }]}>
                {cat}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { paddingHorizontal: 20 },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 24,
  },
  greeting: { fontSize: 14, marginBottom: 2 },
  title: { fontSize: 32, fontWeight: "800", letterSpacing: -0.5 },
  subtitle: { fontSize: 14, marginTop: 2 },
  mascotSmall: { width: 64, height: 64, borderRadius: 32 },
  statsRow: {
    flexDirection: "row",
    borderRadius: 16,
    borderWidth: 1.5,
    padding: 16,
    marginBottom: 28,
    alignItems: "center",
  },
  statItem: { flex: 1, alignItems: "center" },
  statNumber: { fontSize: 24, fontWeight: "700" },
  statLabel: { fontSize: 11, marginTop: 2, fontWeight: "500" },
  statDivider: { width: 1, height: 32 },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 14,
    letterSpacing: -0.3,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginBottom: 28,
  },
  moduleCardWrapper: { width: "47%" },
  moduleCard: {
    borderRadius: 20,
    padding: 20,
    minHeight: 120,
    justifyContent: "flex-end",
    shadowColor: "#e91e8c",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 6,
  },
  moduleName: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
    marginTop: 8,
  },
  moduleSubtitle: {
    color: "rgba(255,255,255,0.8)",
    fontSize: 12,
    marginTop: 2,
  },
  categoriesRow: { gap: 10, paddingRight: 20 },
  categoryChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1.5,
  },
  categoryChipText: { fontSize: 13, fontWeight: "600" },
});
