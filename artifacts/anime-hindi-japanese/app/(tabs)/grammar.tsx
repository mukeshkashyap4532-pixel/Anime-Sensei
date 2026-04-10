import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons, Feather } from "@expo/vector-icons";
import { useColors } from "@/hooks/useColors";
import { GRAMMAR_LESSONS, type GrammarLesson, type GrammarRule } from "@/data/grammar";

function GrammarRuleCard({ rule, colors }: { rule: GrammarRule; colors: ReturnType<typeof useColors> }) {
  const [expanded, setExpanded] = useState(false);
  return (
    <View style={[styles.ruleCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <TouchableOpacity
        onPress={() => setExpanded((e) => !e)}
        style={styles.ruleHeader}
        activeOpacity={0.8}
      >
        <Text style={[styles.ruleTitle, { color: colors.foreground }]}>{rule.title}</Text>
        <Feather
          name={expanded ? "chevron-up" : "chevron-down"}
          size={18}
          color={colors.mutedForeground}
        />
      </TouchableOpacity>
      {expanded && (
        <View style={styles.ruleBody}>
          <Text style={[styles.ruleExplanation, { color: colors.mutedForeground }]}>
            {rule.explanation}
          </Text>
          {rule.structure && (
            <View style={[styles.structureBox, { backgroundColor: colors.primary + "15" }]}>
              <Text style={[styles.structureText, { color: colors.primary }]}>
                {rule.structure}
              </Text>
            </View>
          )}
          {rule.examples.map((ex, i) => (
            <View
              key={i}
              style={[styles.exampleBox, { backgroundColor: colors.surface ?? colors.muted, borderLeftColor: colors.primary }]}
            >
              <Text style={[styles.exHindi, { color: colors.foreground }]}>{ex.hindi}</Text>
              <Text style={[styles.exJapanese, { color: colors.primary }]}>{ex.japanese}</Text>
              <Text style={[styles.exEnglish, { color: colors.mutedForeground }]}>{ex.english}</Text>
            </View>
          ))}
          {rule.notes && (
            <View style={[styles.noteBox, { backgroundColor: "#ffcc0220", borderColor: "#ffcc02" }]}>
              <Ionicons name="bulb" size={16} color="#ffcc02" />
              <Text style={[styles.noteText, { color: colors.foreground }]}>{rule.notes}</Text>
            </View>
          )}
        </View>
      )}
    </View>
  );
}

const LEVEL_COLORS: Record<string, string> = {
  Beginner: "#4caf50",
  Intermediate: "#ff9800",
  Advanced: "#e91e8c",
};

export default function GrammarScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [selectedLesson, setSelectedLesson] = useState<GrammarLesson | null>(null);
  const topPadding = Platform.OS === "web" ? 67 : insets.top;
  const bottomPadding = Platform.OS === "web" ? 34 : insets.bottom;

  if (selectedLesson) {
    return (
      <ScrollView
        style={[styles.container, { backgroundColor: colors.background }]}
        contentContainerStyle={[
          styles.lessonContent,
          { paddingTop: topPadding + 8, paddingBottom: bottomPadding + 100 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <TouchableOpacity
          onPress={() => setSelectedLesson(null)}
          style={styles.backBtn}
          activeOpacity={0.8}
        >
          <Ionicons name="arrow-back" size={22} color={colors.foreground} />
          <Text style={[styles.backText, { color: colors.foreground }]}>Grammar Guide</Text>
        </TouchableOpacity>

        <View
          style={[
            styles.levelBadge,
            { backgroundColor: LEVEL_COLORS[selectedLesson.level] + "22" },
          ]}
        >
          <Text
            style={[
              styles.levelText,
              { color: LEVEL_COLORS[selectedLesson.level] },
            ]}
          >
            {selectedLesson.level}
          </Text>
        </View>

        <Text style={[styles.lessonTitle, { color: colors.foreground }]}>
          {selectedLesson.title}
        </Text>
        <Text style={[styles.lessonSubtitle, { color: colors.mutedForeground }]}>
          {selectedLesson.subtitle}
        </Text>

        <View style={styles.rulesContainer}>
          {selectedLesson.rules.map((rule, i) => (
            <GrammarRuleCard key={i} rule={rule} colors={colors} />
          ))}
        </View>
      </ScrollView>
    );
  }

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={[
        styles.listContent,
        { paddingTop: topPadding + 16, paddingBottom: bottomPadding + 100 },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <Text style={[styles.screenTitle, { color: colors.foreground }]}>
        Grammar Guide
      </Text>
      <Text style={[styles.screenSubtitle, { color: colors.mutedForeground }]}>
        Hindi → Japanese structure
      </Text>

      {GRAMMAR_LESSONS.map((lesson) => (
        <TouchableOpacity
          key={lesson.id}
          onPress={() => setSelectedLesson(lesson)}
          activeOpacity={0.85}
          style={[
            styles.lessonCard,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <View style={[styles.lessonIconBox, { backgroundColor: colors.primary + "20" }]}>
            <Feather name={lesson.icon as any} size={24} color={colors.primary} />
          </View>
          <View style={styles.lessonCardText}>
            <Text style={[styles.lessonCardTitle, { color: colors.foreground }]}>
              {lesson.title}
            </Text>
            <Text style={[styles.lessonCardSub, { color: colors.mutedForeground }]}>
              {lesson.subtitle}
            </Text>
          </View>
          <View style={styles.lessonCardRight}>
            <View
              style={[
                styles.levelPill,
                { backgroundColor: LEVEL_COLORS[lesson.level] + "22" },
              ]}
            >
              <Text style={[styles.levelPillText, { color: LEVEL_COLORS[lesson.level] }]}>
                {lesson.level}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.mutedForeground} />
          </View>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  listContent: { paddingHorizontal: 20, gap: 12 },
  lessonContent: { paddingHorizontal: 20 },
  screenTitle: { fontSize: 28, fontWeight: "800", marginBottom: 4 },
  screenSubtitle: { fontSize: 14, marginBottom: 20 },
  lessonCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1.5,
    shadowColor: "#e91e8c",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },
  lessonIconBox: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  lessonCardText: { flex: 1 },
  lessonCardTitle: { fontSize: 16, fontWeight: "700" },
  lessonCardSub: { fontSize: 13, marginTop: 2 },
  lessonCardRight: { alignItems: "flex-end", gap: 6 },
  levelPill: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 10,
  },
  levelPillText: { fontSize: 11, fontWeight: "700" },
  backBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 20,
  },
  backText: { fontSize: 16, fontWeight: "600" },
  levelBadge: {
    alignSelf: "flex-start",
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    marginBottom: 8,
  },
  levelText: { fontSize: 12, fontWeight: "700" },
  lessonTitle: { fontSize: 26, fontWeight: "800", marginBottom: 4 },
  lessonSubtitle: { fontSize: 14, marginBottom: 24 },
  rulesContainer: { gap: 14 },
  ruleCard: { borderRadius: 16, borderWidth: 1.5, overflow: "hidden" },
  ruleHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
  },
  ruleTitle: { fontSize: 16, fontWeight: "700", flex: 1 },
  ruleBody: { paddingHorizontal: 16, paddingBottom: 16, gap: 12 },
  ruleExplanation: { fontSize: 14, lineHeight: 22 },
  structureBox: { padding: 12, borderRadius: 10 },
  structureText: { fontSize: 14, fontWeight: "600", fontFamily: "monospace" },
  exampleBox: {
    padding: 12,
    borderRadius: 10,
    borderLeftWidth: 3,
    gap: 4,
  },
  exHindi: { fontSize: 16, fontWeight: "600" },
  exJapanese: { fontSize: 16, fontWeight: "700" },
  exEnglish: { fontSize: 13, fontStyle: "italic" },
  noteBox: {
    flexDirection: "row",
    gap: 8,
    padding: 12,
    borderRadius: 10,
    borderWidth: 1.5,
    alignItems: "flex-start",
  },
  noteText: { fontSize: 13, flex: 1, lineHeight: 20 },
});
