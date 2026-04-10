import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useColors } from "@/hooks/useColors";
import { useApp } from "@/context/AppContext";
import { VOCABULARY, CATEGORIES } from "@/data/vocabulary";

type QuizMode = "hindi-to-japanese" | "japanese-to-hindi";
type QuizState = "setup" | "playing" | "result";

interface QuizQuestion {
  id: string;
  question: string;
  questionSub: string;
  correctAnswer: string;
  options: string[];
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function generateQuestions(
  category: string,
  mode: QuizMode,
  count: number
): QuizQuestion[] {
  const pool =
    category === "All"
      ? VOCABULARY
      : VOCABULARY.filter((v) => v.category === category);

  const selected = shuffle(pool).slice(0, count);

  return selected.map((card) => {
    const wrongPool = pool.filter((v) => v.id !== card.id);
    const wrongs = shuffle(wrongPool).slice(0, 3);

    if (mode === "hindi-to-japanese") {
      const correct = card.japanese;
      const options = shuffle([correct, ...wrongs.map((w) => w.japanese)]);
      return {
        id: card.id,
        question: card.hindi,
        questionSub: card.meaning,
        correctAnswer: correct,
        options,
      };
    } else {
      const correct = card.hindi;
      const options = shuffle([correct, ...wrongs.map((w) => w.hindi)]);
      return {
        id: card.id,
        question: card.japanese,
        questionSub: card.romaji,
        correctAnswer: correct,
        options,
      };
    }
  });
}

export default function QuizScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { addQuizScore } = useApp();

  const [quizState, setQuizState] = useState<QuizState>("setup");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [mode, setMode] = useState<QuizMode>("hindi-to-japanese");
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentQ, setCurrentQ] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [answers, setAnswers] = useState<boolean[]>([]);

  const topPadding = Platform.OS === "web" ? 67 : insets.top;
  const bottomPadding = Platform.OS === "web" ? 34 : insets.bottom;

  const startQuiz = useCallback(() => {
    const qs = generateQuestions(selectedCategory, mode, 10);
    setQuestions(qs);
    setCurrentQ(0);
    setSelectedAnswer(null);
    setScore(0);
    setAnswers([]);
    setQuizState("playing");
  }, [selectedCategory, mode]);

  const handleAnswer = useCallback(
    (answer: string) => {
      if (selectedAnswer !== null) return;
      setSelectedAnswer(answer);
      const correct = answer === questions[currentQ].correctAnswer;
      if (correct) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
        setScore((s) => s + 1);
      } else {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
      }
      setAnswers((prev) => [...prev, correct]);

      setTimeout(() => {
        if (currentQ + 1 < questions.length) {
          setCurrentQ((q) => q + 1);
          setSelectedAnswer(null);
        } else {
          const finalScore = correct ? score + 1 : score;
          addQuizScore({
            category: selectedCategory,
            score: finalScore,
            total: questions.length,
            date: Date.now(),
          });
          setQuizState("result");
        }
      }, 1000);
    },
    [selectedAnswer, questions, currentQ, score, addQuizScore, selectedCategory]
  );

  if (quizState === "setup") {
    return (
      <ScrollView
        style={[styles.container, { backgroundColor: colors.background }]}
        contentContainerStyle={[
          styles.setupContent,
          { paddingTop: topPadding + 16, paddingBottom: bottomPadding + 100 },
        ]}
      >
        <Text style={[styles.screenTitle, { color: colors.foreground }]}>
          Vocabulary Test
        </Text>

        <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>
          Quiz Mode
        </Text>
        <View style={styles.modeRow}>
          {(
            [
              { key: "hindi-to-japanese", label: "Hindi → Japanese" },
              { key: "japanese-to-hindi", label: "Japanese → Hindi" },
            ] as { key: QuizMode; label: string }[]
          ).map((m) => (
            <TouchableOpacity
              key={m.key}
              onPress={() => setMode(m.key)}
              style={[
                styles.modeBtn,
                mode === m.key
                  ? { backgroundColor: colors.primary }
                  : { backgroundColor: colors.secondary, borderColor: colors.border, borderWidth: 1.5 },
              ]}
              activeOpacity={0.8}
            >
              <Text
                style={[
                  styles.modeBtnText,
                  { color: mode === m.key ? "#fff" : colors.foreground },
                ]}
              >
                {m.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>
          Category
        </Text>
        <View style={styles.categoryGrid}>
          {["All", ...CATEGORIES].map((cat) => (
            <TouchableOpacity
              key={cat}
              onPress={() => setSelectedCategory(cat)}
              style={[
                styles.catBtn,
                selectedCategory === cat
                  ? { backgroundColor: colors.primary }
                  : {
                      backgroundColor: colors.secondary,
                      borderColor: colors.border,
                      borderWidth: 1.5,
                    },
              ]}
              activeOpacity={0.8}
            >
              <Text
                style={[
                  styles.catBtnText,
                  { color: selectedCategory === cat ? "#fff" : colors.foreground },
                ]}
              >
                {cat}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity
          onPress={startQuiz}
          style={[styles.startBtn, { backgroundColor: colors.primary }]}
          activeOpacity={0.85}
        >
          <Ionicons name="play" size={20} color="#fff" />
          <Text style={styles.startBtnText}>Start Quiz</Text>
        </TouchableOpacity>
      </ScrollView>
    );
  }

  if (quizState === "result") {
    const pct = Math.round((score / questions.length) * 100);
    return (
      <View
        style={[
          styles.container,
          styles.resultContainer,
          {
            backgroundColor: colors.background,
            paddingTop: topPadding + 24,
            paddingBottom: bottomPadding + 100,
          },
        ]}
      >
        <MaterialCommunityIcons
          name={pct >= 70 ? "star-circle" : "emoticon-sad"}
          size={80}
          color={pct >= 70 ? "#ffcc02" : colors.mutedForeground}
        />
        <Text style={[styles.resultTitle, { color: colors.foreground }]}>
          {pct >= 90 ? "Subarashii!" : pct >= 70 ? "Yoku dekimashita!" : "Ganbatte!"}
        </Text>
        <Text style={[styles.resultSubtitle, { color: colors.mutedForeground }]}>
          {pct >= 90 ? "Wonderful!" : pct >= 70 ? "Good job!" : "Keep practicing!"}
        </Text>
        <View
          style={[
            styles.scoreCircle,
            { borderColor: colors.primary },
          ]}
        >
          <Text style={[styles.scoreNumber, { color: colors.primary }]}>{pct}%</Text>
          <Text style={[styles.scoreLabel, { color: colors.mutedForeground }]}>
            {score}/{questions.length}
          </Text>
        </View>
        <View style={styles.resultBtns}>
          <TouchableOpacity
            onPress={startQuiz}
            style={[styles.retryBtn, { backgroundColor: colors.primary }]}
            activeOpacity={0.85}
          >
            <Ionicons name="refresh" size={18} color="#fff" />
            <Text style={styles.retryBtnText}>Try Again</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setQuizState("setup")}
            style={[styles.retryBtn, { backgroundColor: colors.secondary }]}
            activeOpacity={0.85}
          >
            <Ionicons name="settings" size={18} color={colors.foreground} />
            <Text style={[styles.retryBtnText, { color: colors.foreground }]}>
              New Setup
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const q = questions[currentQ];
  return (
    <View
      style={[
        styles.container,
        { backgroundColor: colors.background, paddingTop: topPadding + 8 },
      ]}
    >
      <View style={styles.quizHeader}>
        <Text style={[styles.quizProgress, { color: colors.mutedForeground }]}>
          {currentQ + 1} / {questions.length}
        </Text>
        <View style={[styles.quizProgressBar, { backgroundColor: colors.muted }]}>
          <View
            style={[
              styles.quizProgressFill,
              {
                backgroundColor: colors.primary,
                width: `${((currentQ + 1) / questions.length) * 100}%`,
              },
            ]}
          />
        </View>
      </View>

      <View style={styles.questionArea}>
        <Text style={[styles.questionText, { color: colors.foreground }]}>
          {q.question}
        </Text>
        <Text style={[styles.questionSub, { color: colors.mutedForeground }]}>
          {q.questionSub}
        </Text>
      </View>

      <View style={styles.optionsArea}>
        {q.options.map((option) => {
          const isSelected = selectedAnswer === option;
          const isCorrect = option === q.correctAnswer;
          let bgColor = colors.card;
          let borderColor = colors.border;
          if (selectedAnswer !== null) {
            if (isCorrect) {
              bgColor = "#4caf5022";
              borderColor = "#4caf50";
            } else if (isSelected) {
              bgColor = "#f4433622";
              borderColor = "#f44336";
            }
          }
          return (
            <TouchableOpacity
              key={option}
              onPress={() => handleAnswer(option)}
              activeOpacity={0.85}
              style={[
                styles.optionBtn,
                { backgroundColor: bgColor, borderColor },
              ]}
            >
              <Text style={[styles.optionText, { color: colors.foreground }]}>
                {option}
              </Text>
              {selectedAnswer !== null && isCorrect && (
                <Ionicons name="checkmark-circle" size={20} color="#4caf50" />
              )}
              {selectedAnswer !== null && isSelected && !isCorrect && (
                <Ionicons name="close-circle" size={20} color="#f44336" />
              )}
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: 20 },
  setupContent: { gap: 4 },
  screenTitle: { fontSize: 28, fontWeight: "800", marginBottom: 20 },
  sectionLabel: { fontSize: 13, fontWeight: "600", marginTop: 16, marginBottom: 10, textTransform: "uppercase", letterSpacing: 0.5 },
  modeRow: { flexDirection: "row", gap: 10 },
  modeBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: "center",
  },
  modeBtnText: { fontSize: 14, fontWeight: "600" },
  categoryGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  catBtn: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20 },
  catBtnText: { fontSize: 13, fontWeight: "600" },
  startBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingVertical: 18,
    borderRadius: 16,
    marginTop: 24,
    shadowColor: "#e91e8c",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
  startBtnText: { fontSize: 17, fontWeight: "700", color: "#fff" },
  resultContainer: { alignItems: "center", justifyContent: "center", gap: 16, flex: 1, paddingHorizontal: 32 },
  resultTitle: { fontSize: 28, fontWeight: "800" },
  resultSubtitle: { fontSize: 16 },
  scoreCircle: {
    width: 140,
    height: 140,
    borderRadius: 70,
    borderWidth: 4,
    alignItems: "center",
    justifyContent: "center",
    marginVertical: 8,
  },
  scoreNumber: { fontSize: 40, fontWeight: "800" },
  scoreLabel: { fontSize: 16 },
  resultBtns: { flexDirection: "row", gap: 12, marginTop: 8 },
  retryBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 14,
  },
  retryBtnText: { fontSize: 15, fontWeight: "600", color: "#fff" },
  quizHeader: { paddingHorizontal: 4, marginBottom: 8 },
  quizProgress: { fontSize: 13, fontWeight: "600", marginBottom: 8 },
  quizProgressBar: { height: 6, borderRadius: 3 },
  quizProgressFill: { height: 6, borderRadius: 3 },
  questionArea: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 16,
    minHeight: 160,
  },
  questionText: { fontSize: 40, fontWeight: "700", textAlign: "center", marginBottom: 12 },
  questionSub: { fontSize: 18, textAlign: "center" },
  optionsArea: { gap: 10, paddingBottom: 100 },
  optionBtn: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    borderRadius: 14,
    borderWidth: 1.5,
  },
  optionText: { fontSize: 18, fontWeight: "600", flex: 1 },
});
