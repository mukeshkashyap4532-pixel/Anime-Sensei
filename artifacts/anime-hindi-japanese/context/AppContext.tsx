import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  type ReactNode,
} from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

export interface ReadingNote {
  id: string;
  title: string;
  content: string;
  createdAt: number;
  updatedAt: number;
}

export interface FlashcardProgress {
  [cardId: string]: {
    known: boolean;
    seenCount: number;
  };
}

export interface QuizScore {
  category: string;
  score: number;
  total: number;
  date: number;
}

interface AppContextType {
  notes: ReadingNote[];
  addNote: (title: string, content: string) => void;
  updateNote: (id: string, title: string, content: string) => void;
  deleteNote: (id: string) => void;
  flashcardProgress: FlashcardProgress;
  markCard: (cardId: string, known: boolean) => void;
  quizScores: QuizScore[];
  addQuizScore: (score: QuizScore) => void;
  loadData: () => Promise<void>;
}

const AppContext = createContext<AppContextType | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [notes, setNotes] = useState<ReadingNote[]>([]);
  const [flashcardProgress, setFlashcardProgress] = useState<FlashcardProgress>({});
  const [quizScores, setQuizScores] = useState<QuizScore[]>([]);

  const loadData = useCallback(async () => {
    try {
      const [notesData, progressData, scoresData] = await Promise.all([
        AsyncStorage.getItem("reading_notes"),
        AsyncStorage.getItem("flashcard_progress"),
        AsyncStorage.getItem("quiz_scores"),
      ]);
      if (notesData) setNotes(JSON.parse(notesData));
      if (progressData) setFlashcardProgress(JSON.parse(progressData));
      if (scoresData) setQuizScores(JSON.parse(scoresData));
    } catch {}
  }, []);

  const addNote = useCallback(
    (title: string, content: string) => {
      const newNote: ReadingNote = {
        id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
        title,
        content,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };
      setNotes((prev) => {
        const updated = [newNote, ...prev];
        AsyncStorage.setItem("reading_notes", JSON.stringify(updated)).catch(() => {});
        return updated;
      });
    },
    []
  );

  const updateNote = useCallback((id: string, title: string, content: string) => {
    setNotes((prev) => {
      const updated = prev.map((n) =>
        n.id === id ? { ...n, title, content, updatedAt: Date.now() } : n
      );
      AsyncStorage.setItem("reading_notes", JSON.stringify(updated)).catch(() => {});
      return updated;
    });
  }, []);

  const deleteNote = useCallback((id: string) => {
    setNotes((prev) => {
      const updated = prev.filter((n) => n.id !== id);
      AsyncStorage.setItem("reading_notes", JSON.stringify(updated)).catch(() => {});
      return updated;
    });
  }, []);

  const markCard = useCallback((cardId: string, known: boolean) => {
    setFlashcardProgress((prev) => {
      const updated = {
        ...prev,
        [cardId]: {
          known,
          seenCount: (prev[cardId]?.seenCount ?? 0) + 1,
        },
      };
      AsyncStorage.setItem("flashcard_progress", JSON.stringify(updated)).catch(() => {});
      return updated;
    });
  }, []);

  const addQuizScore = useCallback((score: QuizScore) => {
    setQuizScores((prev) => {
      const updated = [score, ...prev].slice(0, 50);
      AsyncStorage.setItem("quiz_scores", JSON.stringify(updated)).catch(() => {});
      return updated;
    });
  }, []);

  return (
    <AppContext.Provider
      value={{
        notes,
        addNote,
        updateNote,
        deleteNote,
        flashcardProgress,
        markCard,
        quizScores,
        addQuizScore,
        loadData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}
