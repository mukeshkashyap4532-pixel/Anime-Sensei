import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { KeyboardAwareScrollViewCompat } from "@/components/KeyboardAwareScrollViewCompat";
import { useColors } from "@/hooks/useColors";
import { useApp, type ReadingNote } from "@/context/AppContext";

type NoteView = "list" | "edit" | "view";

function formatDate(ts: number) {
  const d = new Date(ts);
  return d.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function NotesScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { notes, addNote, updateNote, deleteNote } = useApp();

  const [view, setView] = useState<NoteView>("list");
  const [editingNote, setEditingNote] = useState<ReadingNote | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editContent, setEditContent] = useState("");
  const [viewingNote, setViewingNote] = useState<ReadingNote | null>(null);

  const topPadding = Platform.OS === "web" ? 67 : insets.top;
  const bottomPadding = Platform.OS === "web" ? 34 : insets.bottom;

  const openNew = () => {
    setEditingNote(null);
    setEditTitle("");
    setEditContent("");
    setView("edit");
  };

  const openEdit = (note: ReadingNote) => {
    setEditingNote(note);
    setEditTitle(note.title);
    setEditContent(note.content);
    setView("edit");
  };

  const saveNote = () => {
    if (!editTitle.trim()) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    if (editingNote) {
      updateNote(editingNote.id, editTitle.trim(), editContent.trim());
    } else {
      addNote(editTitle.trim(), editContent.trim());
    }
    setView("list");
  };

  const confirmDelete = (note: ReadingNote) => {
    Alert.alert("Delete Note", `Delete "${note.title}"?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => {
          deleteNote(note.id);
          setView("list");
        },
      },
    ]);
  };

  if (view === "edit") {
    return (
      <KeyboardAwareScrollViewCompat
        style={[styles.container, { backgroundColor: colors.background }]}
        contentContainerStyle={[
          styles.editContent,
          { paddingTop: topPadding + 8, paddingBottom: bottomPadding + 24 },
        ]}
        keyboardShouldPersistTaps="handled"
        bottomOffset={20}
      >
        <View style={styles.editHeader}>
          <TouchableOpacity onPress={() => setView("list")} activeOpacity={0.8}>
            <Ionicons name="arrow-back" size={24} color={colors.foreground} />
          </TouchableOpacity>
          <Text style={[styles.editHeaderTitle, { color: colors.foreground }]}>
            {editingNote ? "Edit Note" : "New Note"}
          </Text>
          <TouchableOpacity
            onPress={saveNote}
            style={[styles.saveBtn, { backgroundColor: colors.primary }]}
            activeOpacity={0.8}
          >
            <Text style={styles.saveBtnText}>Save</Text>
          </TouchableOpacity>
        </View>
        <TextInput
          value={editTitle}
          onChangeText={setEditTitle}
          placeholder="Note title..."
          placeholderTextColor={colors.mutedForeground}
          style={[
            styles.titleInput,
            { color: colors.foreground, borderBottomColor: colors.border },
          ]}
          maxLength={100}
        />
        <TextInput
          value={editContent}
          onChangeText={setEditContent}
          placeholder="Write your notes here... vocabulary, observations, examples..."
          placeholderTextColor={colors.mutedForeground}
          multiline
          style={[
            styles.contentInput,
            { color: colors.foreground, backgroundColor: colors.card, borderColor: colors.border },
          ]}
          textAlignVertical="top"
        />
      </KeyboardAwareScrollViewCompat>
    );
  }

  if (view === "view" && viewingNote) {
    return (
      <ScrollView
        style={[styles.container, { backgroundColor: colors.background }]}
        contentContainerStyle={[
          styles.viewContent,
          { paddingTop: topPadding + 8, paddingBottom: bottomPadding + 100 },
        ]}
      >
        <View style={styles.viewHeader}>
          <TouchableOpacity onPress={() => setView("list")} activeOpacity={0.8}>
            <Ionicons name="arrow-back" size={24} color={colors.foreground} />
          </TouchableOpacity>
          <View style={styles.viewHeaderActions}>
            <TouchableOpacity onPress={() => openEdit(viewingNote)} activeOpacity={0.8}>
              <Ionicons name="create" size={22} color={colors.primary} />
            </TouchableOpacity>
            <TouchableOpacity onPress={() => confirmDelete(viewingNote)} activeOpacity={0.8}>
              <Ionicons name="trash" size={22} color={colors.destructive} />
            </TouchableOpacity>
          </View>
        </View>
        <Text style={[styles.viewTitle, { color: colors.foreground }]}>
          {viewingNote.title}
        </Text>
        <Text style={[styles.viewDate, { color: colors.mutedForeground }]}>
          {formatDate(viewingNote.updatedAt)}
        </Text>
        <Text style={[styles.viewBody, { color: colors.foreground }]}>
          {viewingNote.content || "No content."}
        </Text>
      </ScrollView>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View
        style={[
          styles.listHeader,
          { paddingTop: topPadding + 8 },
        ]}
      >
        <Text style={[styles.screenTitle, { color: colors.foreground }]}>
          Reading Notes
        </Text>
        <TouchableOpacity
          onPress={openNew}
          style={[styles.addBtn, { backgroundColor: colors.primary }]}
          activeOpacity={0.85}
        >
          <Ionicons name="add" size={20} color="#fff" />
        </TouchableOpacity>
      </View>

      {notes.length === 0 ? (
        <View style={styles.emptyState}>
          <MaterialCommunityIcons
            name="notebook-outline"
            size={64}
            color={colors.muted}
          />
          <Text style={[styles.emptyTitle, { color: colors.mutedForeground }]}>
            No notes yet
          </Text>
          <Text style={[styles.emptySubtitle, { color: colors.mutedForeground }]}>
            Take notes as you learn vocabulary and grammar
          </Text>
          <TouchableOpacity
            onPress={openNew}
            style={[styles.emptyBtn, { backgroundColor: colors.primary }]}
            activeOpacity={0.85}
          >
            <Text style={styles.emptyBtnText}>Create First Note</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={[
            styles.notesList,
            { paddingBottom: (Platform.OS === "web" ? 34 : insets.bottom) + 100 },
          ]}
          showsVerticalScrollIndicator={false}
        >
          {notes.map((note) => (
            <TouchableOpacity
              key={note.id}
              onPress={() => {
                setViewingNote(note);
                setView("view");
              }}
              activeOpacity={0.85}
              style={[
                styles.noteCard,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
            >
              <View style={styles.noteCardBody}>
                <Text
                  style={[styles.noteCardTitle, { color: colors.foreground }]}
                  numberOfLines={1}
                >
                  {note.title}
                </Text>
                <Text
                  style={[styles.noteCardPreview, { color: colors.mutedForeground }]}
                  numberOfLines={2}
                >
                  {note.content || "No content"}
                </Text>
                <Text style={[styles.noteCardDate, { color: colors.mutedForeground }]}>
                  {formatDate(note.updatedAt)}
                </Text>
              </View>
              <View style={styles.noteCardActions}>
                <TouchableOpacity
                  onPress={() => openEdit(note)}
                  activeOpacity={0.8}
                  style={styles.noteAction}
                >
                  <Ionicons name="create-outline" size={20} color={colors.primary} />
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => confirmDelete(note)}
                  activeOpacity={0.8}
                  style={styles.noteAction}
                >
                  <Ionicons name="trash-outline" size={20} color={colors.destructive} />
                </TouchableOpacity>
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  listHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  screenTitle: { fontSize: 28, fontWeight: "800" },
  addBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    paddingHorizontal: 32,
  },
  emptyTitle: { fontSize: 18, fontWeight: "700" },
  emptySubtitle: { fontSize: 14, textAlign: "center" },
  emptyBtn: {
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 14,
    marginTop: 8,
  },
  emptyBtnText: { color: "#fff", fontSize: 15, fontWeight: "600" },
  notesList: { paddingHorizontal: 20, gap: 12 },
  noteCard: {
    flexDirection: "row",
    borderRadius: 16,
    borderWidth: 1.5,
    padding: 16,
  },
  noteCardBody: { flex: 1 },
  noteCardTitle: { fontSize: 16, fontWeight: "700", marginBottom: 4 },
  noteCardPreview: { fontSize: 13, lineHeight: 18, marginBottom: 8 },
  noteCardDate: { fontSize: 11 },
  noteCardActions: { justifyContent: "space-around", marginLeft: 8 },
  noteAction: { padding: 4 },
  editContent: { paddingHorizontal: 20 },
  editHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  editHeaderTitle: { fontSize: 18, fontWeight: "700" },
  saveBtn: { paddingHorizontal: 18, paddingVertical: 8, borderRadius: 12 },
  saveBtnText: { color: "#fff", fontSize: 14, fontWeight: "600" },
  titleInput: {
    fontSize: 22,
    fontWeight: "700",
    borderBottomWidth: 1.5,
    paddingBottom: 12,
    marginBottom: 16,
  },
  contentInput: {
    fontSize: 15,
    lineHeight: 24,
    padding: 16,
    borderRadius: 14,
    borderWidth: 1.5,
    minHeight: 300,
  },
  viewContent: { paddingHorizontal: 20 },
  viewHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  viewHeaderActions: { flexDirection: "row", gap: 16 },
  viewTitle: { fontSize: 26, fontWeight: "800", marginBottom: 6 },
  viewDate: { fontSize: 12, marginBottom: 20 },
  viewBody: { fontSize: 15, lineHeight: 26 },
});
