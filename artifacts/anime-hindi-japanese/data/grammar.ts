export interface GrammarLesson {
  id: string;
  title: string;
  subtitle: string;
  level: "Beginner" | "Intermediate" | "Advanced";
  icon: string;
  rules: GrammarRule[];
}

export interface GrammarRule {
  title: string;
  explanation: string;
  structure?: string;
  examples: { hindi: string; japanese: string; english: string }[];
  notes?: string;
}

export const GRAMMAR_LESSONS: GrammarLesson[] = [
  {
    id: "gl1",
    title: "Basic Sentence Structure",
    subtitle: "Subject-Object-Verb order",
    level: "Beginner",
    icon: "book-open",
    rules: [
      {
        title: "SOV Order",
        explanation:
          "Japanese uses Subject-Object-Verb (SOV) order, unlike Hindi's flexible SOV or English's SVO. The verb always comes last.",
        structure: "[Subject] + は/が + [Object] + を + [Verb]",
        examples: [
          {
            hindi: "मैं पानी पीता हूँ।",
            japanese: "私は水を飲みます。",
            english: "I drink water.",
          },
          {
            hindi: "वह किताब पढ़ता है।",
            japanese: "彼は本を読みます。",
            english: "He reads a book.",
          },
          {
            hindi: "हम सेब खाते हैं।",
            japanese: "私たちはりんごを食べます。",
            english: "We eat apples.",
          },
        ],
        notes: "Japanese is very similar to Hindi in SOV structure! This makes learning easier for Hindi speakers.",
      },
      {
        title: "Topic Marker は (wa)",
        explanation:
          "The particle は (wa) marks the topic of the sentence. Like Hindi's subject markers, it identifies what the sentence is about.",
        structure: "[Topic] + は",
        examples: [
          {
            hindi: "मैं छात्र हूँ।",
            japanese: "私は学生です。",
            english: "I am a student.",
          },
          {
            hindi: "वह अध्यापक है।",
            japanese: "彼は先生です。",
            english: "He is a teacher.",
          },
        ],
      },
    ],
  },
  {
    id: "gl2",
    title: "Particles (助詞)",
    subtitle: "The connectors of Japanese",
    level: "Beginner",
    icon: "link",
    rules: [
      {
        title: "Object Marker を (wo/o)",
        explanation:
          "The particle を marks the direct object of a verb. In Hindi, direct objects are often indicated by को or just context.",
        structure: "[Object] + を + [Verb]",
        examples: [
          {
            hindi: "मैं खाना खाता हूँ।",
            japanese: "私はご飯を食べます。",
            english: "I eat food.",
          },
          {
            hindi: "वह गाना सुनती है।",
            japanese: "彼女は音楽を聞きます。",
            english: "She listens to music.",
          },
        ],
      },
      {
        title: "Location Marker に (ni) and で (de)",
        explanation:
          "に indicates direction/existence location. で indicates where an action takes place. Similar to Hindi में/को/पर.",
        examples: [
          {
            hindi: "मैं स्कूल जाता हूँ।",
            japanese: "私は学校に行きます。",
            english: "I go to school.",
          },
          {
            hindi: "मैं स्कूल में पढ़ता हूँ।",
            japanese: "私は学校で勉強します。",
            english: "I study at school.",
          },
        ],
      },
    ],
  },
  {
    id: "gl3",
    title: "Verb Forms",
    subtitle: "Masu form & politeness",
    level: "Beginner",
    icon: "edit",
    rules: [
      {
        title: "Polite Present/Future (ます Form)",
        explanation:
          "The ます (masu) form is the polite present/future tense. It's the most commonly used form in daily conversation.",
        structure: "[Verb stem] + ます",
        examples: [
          {
            hindi: "मैं जाता हूँ। / मैं जाऊँगा।",
            japanese: "行きます。",
            english: "I go / I will go.",
          },
          {
            hindi: "वह खाती है।",
            japanese: "食べます。",
            english: "She eats.",
          },
          {
            hindi: "मैं सोता हूँ।",
            japanese: "寝ます。",
            english: "I sleep.",
          },
        ],
        notes: "Unlike Hindi, Japanese doesn't conjugate differently for he/she/they. Context or pronouns clarify who.",
      },
      {
        title: "Negative Form (ません)",
        explanation:
          "To make a ます verb negative, replace ます with ません.",
        structure: "[Verb stem] + ません",
        examples: [
          {
            hindi: "मैं नहीं जाता।",
            japanese: "行きません。",
            english: "I don't go.",
          },
          {
            hindi: "वह नहीं खाती।",
            japanese: "食べません。",
            english: "She doesn't eat.",
          },
        ],
      },
    ],
  },
  {
    id: "gl4",
    title: "The Copula です (desu)",
    subtitle: "Saying 'is/are/am'",
    level: "Beginner",
    icon: "equals",
    rules: [
      {
        title: "です (desu) — Polite Copula",
        explanation:
          "です is the polite form of 'to be' (is/am/are). Similar to Hindi है/हैं/हो but it never changes for person or number.",
        structure: "[Noun/Adjective] + です",
        examples: [
          {
            hindi: "मैं भारतीय हूँ।",
            japanese: "私はインド人です。",
            english: "I am Indian.",
          },
          {
            hindi: "यह सुंदर है।",
            japanese: "これはきれいです。",
            english: "This is beautiful.",
          },
          {
            hindi: "वे छात्र हैं।",
            japanese: "彼らは学生です。",
            english: "They are students.",
          },
        ],
        notes: "です doesn't change for I/you/he/she — this is simpler than Hindi where हूँ/हो/है/हैं vary!",
      },
    ],
  },
  {
    id: "gl5",
    title: "Adjectives",
    subtitle: "i-adjectives & na-adjectives",
    level: "Intermediate",
    icon: "star",
    rules: [
      {
        title: "い-Adjectives (i-adjectives)",
        explanation:
          "These adjectives end in い and conjugate directly. They modify nouns or follow です.",
        examples: [
          {
            hindi: "वह लड़की सुंदर है।",
            japanese: "彼女はきれいです。",
            english: "She is beautiful.",
          },
          {
            hindi: "यह खाना स्वादिष्ट है।",
            japanese: "この食べ物はおいしいです。",
            english: "This food is delicious.",
          },
          {
            hindi: "मौसम ठंडा है।",
            japanese: "天気は寒いです。",
            english: "The weather is cold.",
          },
        ],
      },
      {
        title: "な-Adjectives (na-adjectives)",
        explanation:
          "These adjectives use な before nouns and plain form before です. Similar to Hindi adjectives that need 'है'.",
        examples: [
          {
            hindi: "वह एक प्रसिद्ध व्यक्ति है।",
            japanese: "彼は有名な人です。",
            english: "He is a famous person.",
          },
          {
            hindi: "यह जगह शांत है।",
            japanese: "ここは静かです。",
            english: "This place is quiet.",
          },
        ],
      },
    ],
  },
  {
    id: "gl6",
    title: "Questions",
    subtitle: "Asking in Japanese",
    level: "Beginner",
    icon: "help-circle",
    rules: [
      {
        title: "Question Particle か (ka)",
        explanation:
          "Add か at the end of a statement to make it a question. This is like Hindi's क्या? at the start, but it goes at the end.",
        structure: "[Statement] + か？",
        examples: [
          {
            hindi: "क्या आप छात्र हैं?",
            japanese: "あなたは学生ですか？",
            english: "Are you a student?",
          },
          {
            hindi: "क्या आप जापानी खाना पसंद करते हैं?",
            japanese: "日本食が好きですか？",
            english: "Do you like Japanese food?",
          },
        ],
        notes: "In Japanese, question mark (?) is optional since か already signals a question.",
      },
    ],
  },
];
