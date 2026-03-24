import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  Brain,
  CheckCircle,
  Clock,
  Loader2,
  RotateCcw,
  Trophy,
  XCircle,
} from "lucide-react";
import { useEffect, useState } from "react";
import type { QuizQuestion } from "../backend";
import { useActor } from "../hooks/useActor";

type Category = "GK" | "Computer" | "Government Exams";
type Phase = "select" | "quiz" | "result";

const CATEGORIES: {
  id: Category;
  label: string;
  emoji: string;
  desc: string;
}[] = [
  {
    id: "GK",
    label: "General Knowledge",
    emoji: "🌍",
    desc: "Nepal & World GK, Current Affairs, Science",
  },
  {
    id: "Computer",
    label: "Computer Operator",
    emoji: "💻",
    desc: "MS Office, Programming Basics, IT Concepts",
  },
  {
    id: "Government Exams",
    label: "Government Exams",
    emoji: "🏛️",
    desc: "Loksewa, PSC, Civil Service preparation",
  },
];

export default function QuizPage() {
  const { actor } = useActor();
  const [phase, setPhase] = useState<Phase>("select");
  const [category, setCategory] = useState<Category | null>(null);
  const [currentQ, setCurrentQ] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [answers, setAnswers] = useState<(number | null)[]>([]);
  const [timeLeft, setTimeLeft] = useState(60);
  const [showFeedback, setShowFeedback] = useState(false);

  const { data: questions = [], isLoading } = useQuery<QuizQuestion[]>({
    queryKey: ["quiz", category],
    queryFn: () => actor!.getQuizQuestions(category!),
    enabled: !!actor && !!category,
  });

  // biome-ignore lint/correctness/useExhaustiveDependencies: timer resets on question change
  useEffect(() => {
    if (phase !== "quiz" || showFeedback) return;
    setTimeLeft(60);
    const interval = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(interval);
          setShowFeedback(true);
          setAnswers((prev) => [...prev, null]);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [phase, currentQ, showFeedback]);

  const startQuiz = (cat: Category) => {
    setCategory(cat);
    setPhase("quiz");
    setCurrentQ(0);
    setAnswers([]);
    setSelected(null);
    setShowFeedback(false);
  };

  const handleAnswer = (idx: number) => {
    if (showFeedback) return;
    setSelected(idx);
    setShowFeedback(true);
    setAnswers((prev) => [...prev, idx]);
  };

  const handleNext = () => {
    if (currentQ + 1 >= questions.length) {
      setPhase("result");
    } else {
      setCurrentQ((c) => c + 1);
      setSelected(null);
      setShowFeedback(false);
    }
  };

  const score = answers.filter(
    (a, i) => a !== null && a === Number(questions[i]?.correctIndex),
  ).length;

  if (phase === "select") {
    return (
      <div className="container mx-auto px-4 py-10 animate-fade-in">
        <div className="text-center mb-10">
          <h1 className="text-3xl font-bold text-foreground">Practice Quiz</h1>
          <p className="text-muted-foreground mt-2">
            Test your knowledge across different exam categories
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-3xl mx-auto">
          {CATEGORIES.map((cat) => (
            <button
              type="button"
              key={cat.id}
              onClick={() => startQuiz(cat.id)}
              className="bg-card border border-border rounded-2xl p-6 text-left hover:border-accent/40 hover:shadow-lg transition-all group"
            >
              <div className="text-4xl mb-4">{cat.emoji}</div>
              <h2 className="font-bold text-foreground text-lg mb-1 group-hover:text-accent transition-colors">
                {cat.label}
              </h2>
              <p className="text-muted-foreground text-sm mb-4">{cat.desc}</p>
              <div className="flex items-center gap-1 text-accent text-sm font-medium">
                Start Quiz <ArrowRight className="w-4 h-4" />
              </div>
            </button>
          ))}
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-32">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
        <span className="ml-3 text-muted-foreground">Loading questions...</span>
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <Brain className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
        <p className="text-muted-foreground">
          No questions available for this category yet.
        </p>
        <Button onClick={() => setPhase("select")} className="mt-4">
          Choose Another Category
        </Button>
      </div>
    );
  }

  if (phase === "result") {
    const percentage = Math.round((score / questions.length) * 100);
    const grade =
      percentage >= 80
        ? "Excellent!"
        : percentage >= 60
          ? "Good Job!"
          : percentage >= 40
            ? "Keep Practicing"
            : "Needs Improvement";
    return (
      <div className="container mx-auto px-4 py-10 max-w-2xl animate-fade-in">
        <div className="bg-card border border-border rounded-2xl p-8 text-center shadow-card">
          <Trophy className="w-16 h-16 text-accent mx-auto mb-4" />
          <h2 className="text-3xl font-bold text-foreground mb-1">
            Quiz Complete!
          </h2>
          <p className="text-muted-foreground mb-6">{grade}</p>
          <div className="text-6xl font-bold text-primary mb-2">
            {score}
            <span className="text-2xl text-muted-foreground">
              /{questions.length}
            </span>
          </div>
          <div className="text-xl text-accent font-semibold mb-6">
            {percentage}% Score
          </div>
          <Progress value={percentage} className="mb-8 h-3" />

          <div className="text-left space-y-3 mb-8 max-h-64 overflow-y-auto">
            {questions.map((q, i) => {
              const userAns = answers[i];
              const correct = Number(q.correctIndex);
              const isCorrect = userAns === correct;
              return (
                <div
                  key={q.question}
                  className={`rounded-lg p-3 text-sm border ${
                    isCorrect
                      ? "bg-green-50 border-green-200 dark:bg-green-900/20 dark:border-green-800"
                      : "bg-red-50 border-red-200 dark:bg-red-900/20 dark:border-red-800"
                  }`}
                >
                  <div className="flex items-start gap-2">
                    {isCorrect ? (
                      <CheckCircle className="w-4 h-4 text-green-600 mt-0.5 shrink-0" />
                    ) : (
                      <XCircle className="w-4 h-4 text-red-600 mt-0.5 shrink-0" />
                    )}
                    <div>
                      <p className="font-medium text-foreground">
                        {q.question}
                      </p>
                      {!isCorrect && (
                        <p className="text-green-700 dark:text-green-400 text-xs mt-1">
                          Correct: {q.options[correct]}
                        </p>
                      )}
                      {q.explanation && (
                        <p className="text-muted-foreground text-xs mt-1 italic">
                          {q.explanation}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex gap-3 justify-center">
            <Button onClick={() => startQuiz(category!)} variant="outline">
              <RotateCcw className="w-4 h-4 mr-2" />
              Try Again
            </Button>
            <Button
              onClick={() => setPhase("select")}
              className="bg-primary text-primary-foreground"
            >
              Choose Category
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const q = questions[currentQ];
  const progress = (currentQ / questions.length) * 100;
  const optionLabels = ["A", "B", "C", "D"];

  return (
    <div className="container mx-auto px-4 py-10 max-w-2xl animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <div>
          <span className="text-sm text-muted-foreground">
            Question {currentQ + 1} of {questions.length}
          </span>
          <p className="text-xs text-accent font-medium">{category}</p>
        </div>
        <div
          className={`flex items-center gap-1 font-mono font-bold ${timeLeft <= 10 ? "text-red-500" : "text-foreground"}`}
        >
          <Clock className="w-4 h-4" />
          {timeLeft}s
        </div>
      </div>

      <Progress value={progress} className="mb-6 h-2" />

      <div className="bg-card border border-border rounded-2xl p-6 shadow-card mb-4">
        <h2 className="text-lg font-semibold text-foreground leading-snug mb-6">
          {q.question}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {q.options.map((option, idx) => {
            let btnClass =
              "border border-border bg-background text-foreground hover:border-primary hover:bg-primary/5";
            if (showFeedback) {
              if (idx === Number(q.correctIndex))
                btnClass =
                  "border-2 border-green-500 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400";
              else if (idx === selected)
                btnClass =
                  "border-2 border-red-500 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400";
              else
                btnClass =
                  "border border-border bg-background text-muted-foreground opacity-60";
            } else if (selected === idx) {
              btnClass = "border-2 border-primary bg-primary/10 text-primary";
            }
            return (
              <button
                type="button"
                key={option}
                onClick={() => handleAnswer(idx)}
                disabled={showFeedback}
                className={`rounded-xl p-3 text-left text-sm transition-all flex items-start gap-2 ${btnClass}`}
              >
                <span className="w-6 h-6 rounded-full bg-current/10 flex items-center justify-center text-xs font-bold shrink-0">
                  {optionLabels[idx]}
                </span>
                {option}
              </button>
            );
          })}
        </div>
        {showFeedback && q.explanation && (
          <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
            <p className="text-sm text-blue-700 dark:text-blue-400 italic">
              💡 {q.explanation}
            </p>
          </div>
        )}
      </div>

      {showFeedback && (
        <Button
          onClick={handleNext}
          className="w-full bg-primary text-primary-foreground"
        >
          {currentQ + 1 >= questions.length ? "See Results" : "Next Question"}{" "}
          <ArrowRight className="ml-2 w-4 h-4" />
        </Button>
      )}
    </div>
  );
}
