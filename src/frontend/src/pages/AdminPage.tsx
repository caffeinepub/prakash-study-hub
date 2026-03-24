import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  BookOpen,
  Brain,
  Edit,
  Eye,
  FileText,
  Loader2,
  Lock,
  LogOut,
  MessageSquare,
  Plus,
  Trash2,
  Users,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import type {
  BlogPost,
  ContactSubmission,
  NewsletterSubscriber,
  QuizQuestion,
  StudyMaterial,
} from "../backend";
import { useActor } from "../hooks/useActor";

const ADMIN_PIN = "admin123";

export default function AdminPage() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  const [pin, setPin] = useState("");
  const [isLoggedIn, setIsLoggedIn] = useState(
    () => sessionStorage.getItem("adminAuth") === "true",
  );
  const [pinError, setPinError] = useState(false);

  // Blog state
  const [blogOpen, setBlogOpen] = useState(false);
  const [blogForm, setBlogForm] = useState({
    title: "",
    category: "",
    tags: "",
    content: "",
    thumbnail: "",
    author: "Prakash Pandey",
  });

  // Material state
  const [matOpen, setMatOpen] = useState(false);
  const [matForm, setMatForm] = useState({
    title: "",
    category: "Government Exams",
    description: "",
    fileUrl: "",
    isFree: true,
  });

  // Quiz state
  const [quizOpen, setQuizOpen] = useState(false);
  const [quizForm, setQuizForm] = useState({
    category: "GK",
    question: "",
    options: ["", "", "", ""],
    correctIndex: 0,
    explanation: "",
  });

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (pin === ADMIN_PIN) {
      setIsLoggedIn(true);
      sessionStorage.setItem("adminAuth", "true");
      setPinError(false);
    } else {
      setPinError(true);
    }
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    sessionStorage.removeItem("adminAuth");
  };

  // Queries
  const { data: posts = [], isLoading: postsLoading } = useQuery<BlogPost[]>({
    queryKey: ["blog-posts"],
    queryFn: () => actor!.getBlogPosts(),
    enabled: !!actor && isLoggedIn,
  });
  const { data: materials = [], isLoading: matsLoading } = useQuery<
    StudyMaterial[]
  >({
    queryKey: ["study-materials"],
    queryFn: () => actor!.getStudyMaterials(null),
    enabled: !!actor && isLoggedIn,
  });
  const { data: questions = [], isLoading: questLoading } = useQuery<
    QuizQuestion[]
  >({
    queryKey: ["quiz-all"],
    queryFn: async () => {
      if (!actor) return [];
      const [gk, comp, gov] = await Promise.all([
        actor.getQuizQuestions("GK"),
        actor.getQuizQuestions("Computer"),
        actor.getQuizQuestions("Government Exams"),
      ]);
      return [...gk, ...comp, ...gov];
    },
    enabled: !!actor && isLoggedIn,
  });
  const { data: contacts = [] } = useQuery<ContactSubmission[]>({
    queryKey: ["contacts"],
    queryFn: () => actor!.getContactSubmissions(),
    enabled: !!actor && isLoggedIn,
  });
  const { data: subscribers = [] } = useQuery<NewsletterSubscriber[]>({
    queryKey: ["subscribers"],
    queryFn: () => actor!.getNewsletterSubscribers(),
    enabled: !!actor && isLoggedIn,
  });

  // Mutations
  const addBlogMutation = useMutation({
    mutationFn: () =>
      actor!.addBlogPost(
        blogForm.title,
        blogForm.category,
        blogForm.tags
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
        blogForm.content,
        blogForm.thumbnail,
        blogForm.author,
      ),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["blog-posts"] });
      setBlogOpen(false);
      setBlogForm({
        title: "",
        category: "",
        tags: "",
        content: "",
        thumbnail: "",
        author: "Prakash Pandey",
      });
      toast.success("Blog post added!");
    },
    onError: () => toast.error("Failed to add post."),
  });

  const deleteBlogMutation = useMutation({
    mutationFn: (id: bigint) => actor!.deleteBlogPost(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["blog-posts"] });
      toast.success("Post deleted.");
    },
  });

  const addMatMutation = useMutation({
    mutationFn: () =>
      actor!.addStudyMaterial(
        matForm.title,
        matForm.category,
        matForm.description,
        matForm.fileUrl,
        matForm.isFree,
      ),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["study-materials"] });
      setMatOpen(false);
      setMatForm({
        title: "",
        category: "Government Exams",
        description: "",
        fileUrl: "",
        isFree: true,
      });
      toast.success("Material added!");
    },
    onError: () => toast.error("Failed to add material."),
  });

  const deleteMatMutation = useMutation({
    mutationFn: (id: bigint) => actor!.deleteStudyMaterial(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["study-materials"] });
      toast.success("Material deleted.");
    },
  });

  const addQuizMutation = useMutation({
    mutationFn: () =>
      actor!.addQuizQuestion(
        quizForm.category,
        quizForm.question,
        quizForm.options,
        BigInt(quizForm.correctIndex),
        quizForm.explanation,
      ),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["quiz-all"] });
      queryClient.invalidateQueries({ queryKey: ["quiz"] });
      setQuizOpen(false);
      setQuizForm({
        category: "GK",
        question: "",
        options: ["", "", "", ""],
        correctIndex: 0,
        explanation: "",
      });
      toast.success("Question added!");
    },
    onError: () => toast.error("Failed to add question."),
  });

  const deleteQuizMutation = useMutation({
    mutationFn: (id: bigint) => actor!.deleteQuizQuestion(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["quiz-all"] });
      queryClient.invalidateQueries({ queryKey: ["quiz"] });
      toast.success("Question deleted.");
    },
  });

  if (!isLoggedIn) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center px-4 animate-fade-in">
        <div className="bg-card border border-border rounded-2xl p-8 w-full max-w-sm shadow-card">
          <div className="text-center mb-6">
            <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-3">
              <Lock className="w-7 h-7 text-primary" />
            </div>
            <h1 className="text-xl font-bold text-foreground">Admin Panel</h1>
            <p className="text-muted-foreground text-sm mt-1">
              Enter your admin PIN to continue
            </p>
          </div>
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="pin">Admin PIN</Label>
              <Input
                id="pin"
                type="password"
                placeholder="Enter PIN"
                value={pin}
                onChange={(e) => {
                  setPin(e.target.value);
                  setPinError(false);
                }}
                className={pinError ? "border-destructive" : ""}
              />
              {pinError && (
                <p className="text-destructive text-xs">
                  Incorrect PIN. Please try again.
                </p>
              )}
            </div>
            <Button
              type="submit"
              className="w-full bg-primary text-primary-foreground"
            >
              Login
            </Button>
          </form>
          <p className="text-xs text-muted-foreground text-center mt-4">
            Default PIN: admin123
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-10 animate-fade-in">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            Admin Dashboard
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Manage your study hub content
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={handleLogout}>
          <LogOut className="w-4 h-4 mr-2" />
          Logout
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {[
          {
            icon: BookOpen,
            label: "Blog Posts",
            value: posts.length,
            color: "text-blue-600 bg-blue-50 dark:bg-blue-900/20",
          },
          {
            icon: FileText,
            label: "Materials",
            value: materials.length,
            color: "text-purple-600 bg-purple-50 dark:bg-purple-900/20",
          },
          {
            icon: Brain,
            label: "Quiz Questions",
            value: questions.length,
            color: "text-green-600 bg-green-50 dark:bg-green-900/20",
          },
          {
            icon: Users,
            label: "Subscribers",
            value: subscribers.length,
            color: "text-orange-600 bg-orange-50 dark:bg-orange-900/20",
          },
        ].map(({ icon: Icon, label, value, color }) => (
          <div
            key={label}
            className="bg-card border border-border rounded-xl p-4 shadow-card"
          >
            <div
              className={`w-10 h-10 rounded-lg ${color} flex items-center justify-center mb-2`}
            >
              <Icon className="w-5 h-5" />
            </div>
            <div className="text-2xl font-bold text-foreground">{value}</div>
            <div className="text-sm text-muted-foreground">{label}</div>
          </div>
        ))}
      </div>

      <Tabs defaultValue="posts">
        <TabsList className="mb-6 flex-wrap h-auto">
          <TabsTrigger value="posts">
            <BookOpen className="w-4 h-4 mr-1.5" />
            Blog Posts
          </TabsTrigger>
          <TabsTrigger value="materials">
            <FileText className="w-4 h-4 mr-1.5" />
            Materials
          </TabsTrigger>
          <TabsTrigger value="quiz">
            <Eye className="w-4 h-4 mr-1.5" />
            Quiz
          </TabsTrigger>
          <TabsTrigger value="messages">
            <MessageSquare className="w-4 h-4 mr-1.5" />
            Messages
          </TabsTrigger>
          <TabsTrigger value="subscribers">
            <Users className="w-4 h-4 mr-1.5" />
            Subscribers
          </TabsTrigger>
        </TabsList>

        {/* Blog Posts */}
        <TabsContent value="posts">
          <div className="flex justify-between items-center mb-4">
            <h2 className="font-semibold text-foreground">
              Blog Posts ({posts.length})
            </h2>
            <Button
              size="sm"
              className="bg-accent hover:bg-accent/90 text-white"
              onClick={() => setBlogOpen(true)}
            >
              <Plus className="w-4 h-4 mr-1" />
              Add Post
            </Button>
          </div>
          {postsLoading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="w-6 h-6 animate-spin text-primary" />
            </div>
          ) : (
            <div className="border border-border rounded-xl overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Title</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Author</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {posts.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={5}
                        className="text-center text-muted-foreground py-8"
                      >
                        No blog posts yet.
                      </TableCell>
                    </TableRow>
                  ) : (
                    posts.map((post, i) => (
                      <TableRow key={`row-${i}-${Date.now()}`}>
                        <TableCell className="font-medium max-w-xs truncate">
                          {post.title}
                        </TableCell>
                        <TableCell>
                          <Badge variant="secondary">{post.category}</Badge>
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {post.author}
                        </TableCell>
                        <TableCell>
                          <span
                            className={`text-xs px-2 py-0.5 rounded-full ${post.isPublished ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400" : "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400"}`}
                          >
                            {post.isPublished ? "Published" : "Draft"}
                          </span>
                        </TableCell>
                        <TableCell>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="text-destructive hover:text-destructive"
                            onClick={() => deleteBlogMutation.mutate(BigInt(i))}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          )}
        </TabsContent>

        {/* Study Materials */}
        <TabsContent value="materials">
          <div className="flex justify-between items-center mb-4">
            <h2 className="font-semibold text-foreground">
              Study Materials ({materials.length})
            </h2>
            <Button
              size="sm"
              className="bg-accent hover:bg-accent/90 text-white"
              onClick={() => setMatOpen(true)}
            >
              <Plus className="w-4 h-4 mr-1" />
              Add Material
            </Button>
          </div>
          {matsLoading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="w-6 h-6 animate-spin text-primary" />
            </div>
          ) : (
            <div className="border border-border rounded-xl overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Title</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Access</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {materials.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={4}
                        className="text-center text-muted-foreground py-8"
                      >
                        No materials yet.
                      </TableCell>
                    </TableRow>
                  ) : (
                    materials.map((mat, i) => (
                      <TableRow key={`row-${i}-${Date.now()}`}>
                        <TableCell className="font-medium max-w-xs truncate">
                          {mat.title}
                        </TableCell>
                        <TableCell>
                          <Badge variant="secondary">{mat.category}</Badge>
                        </TableCell>
                        <TableCell>
                          <span
                            className={`text-xs px-2 py-0.5 rounded-full ${mat.isFree ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400" : "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400"}`}
                          >
                            {mat.isFree ? "Free" : "Premium"}
                          </span>
                        </TableCell>
                        <TableCell>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="text-destructive hover:text-destructive"
                            onClick={() => deleteMatMutation.mutate(BigInt(i))}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          )}
        </TabsContent>

        {/* Quiz Questions */}
        <TabsContent value="quiz">
          <div className="flex justify-between items-center mb-4">
            <h2 className="font-semibold text-foreground">
              Quiz Questions ({questions.length})
            </h2>
            <Button
              size="sm"
              className="bg-accent hover:bg-accent/90 text-white"
              onClick={() => setQuizOpen(true)}
            >
              <Plus className="w-4 h-4 mr-1" />
              Add Question
            </Button>
          </div>
          {questLoading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="w-6 h-6 animate-spin text-primary" />
            </div>
          ) : (
            <div className="border border-border rounded-xl overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Question</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {questions.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={3}
                        className="text-center text-muted-foreground py-8"
                      >
                        No questions yet.
                      </TableCell>
                    </TableRow>
                  ) : (
                    questions.map((q, i) => (
                      <TableRow key={`row-${i}-${Date.now()}`}>
                        <TableCell className="max-w-md truncate">
                          {q.question}
                        </TableCell>
                        <TableCell>
                          <Badge variant="secondary">{q.category}</Badge>
                        </TableCell>
                        <TableCell>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="text-destructive hover:text-destructive"
                            onClick={() => deleteQuizMutation.mutate(BigInt(i))}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          )}
        </TabsContent>

        {/* Messages */}
        <TabsContent value="messages">
          <h2 className="font-semibold text-foreground mb-4">
            Contact Messages ({contacts.length})
          </h2>
          {contacts.length === 0 ? (
            <div className="text-center py-16 text-muted-foreground">
              No messages yet.
            </div>
          ) : (
            <div className="space-y-3">
              {contacts.map((c) => (
                <div
                  key={c.email}
                  className="bg-card border border-border rounded-xl p-4"
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-semibold text-foreground">
                      {c.name}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {new Date(
                        Number(c.createdAt) / 1_000_000,
                      ).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {c.email} · {c.subject}
                  </p>
                  <p className="text-sm text-foreground mt-2">{c.message}</p>
                </div>
              ))}
            </div>
          )}
        </TabsContent>

        {/* Subscribers */}
        <TabsContent value="subscribers">
          <h2 className="font-semibold text-foreground mb-4">
            Newsletter Subscribers ({subscribers.length})
          </h2>
          {subscribers.length === 0 ? (
            <div className="text-center py-16 text-muted-foreground">
              No subscribers yet.
            </div>
          ) : (
            <div className="border border-border rounded-xl overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Email</TableHead>
                    <TableHead>Subscribed On</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {subscribers.map((s, i) => (
                    <TableRow key={`row-${i}-${Date.now()}`}>
                      <TableCell>{s.email}</TableCell>
                      <TableCell className="text-muted-foreground">
                        {new Date(
                          Number(s.createdAt) / 1_000_000,
                        ).toLocaleDateString()}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Blog Post Modal */}
      <Dialog open={blogOpen} onOpenChange={setBlogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Add Blog Post</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <Label>Title</Label>
              <Input
                value={blogForm.title}
                onChange={(e) =>
                  setBlogForm((f) => ({ ...f, title: e.target.value }))
                }
                placeholder="Article title"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Category</Label>
                <Input
                  value={blogForm.category}
                  onChange={(e) =>
                    setBlogForm((f) => ({ ...f, category: e.target.value }))
                  }
                  placeholder="e.g. Loksewa"
                />
              </div>
              <div>
                <Label>Author</Label>
                <Input
                  value={blogForm.author}
                  onChange={(e) =>
                    setBlogForm((f) => ({ ...f, author: e.target.value }))
                  }
                />
              </div>
            </div>
            <div>
              <Label>Tags (comma-separated)</Label>
              <Input
                value={blogForm.tags}
                onChange={(e) =>
                  setBlogForm((f) => ({ ...f, tags: e.target.value }))
                }
                placeholder="loksewa, tips, nepal"
              />
            </div>
            <div>
              <Label>Thumbnail URL</Label>
              <Input
                value={blogForm.thumbnail}
                onChange={(e) =>
                  setBlogForm((f) => ({ ...f, thumbnail: e.target.value }))
                }
                placeholder="https://..."
              />
            </div>
            <div>
              <Label>Content</Label>
              <Textarea
                rows={6}
                value={blogForm.content}
                onChange={(e) =>
                  setBlogForm((f) => ({ ...f, content: e.target.value }))
                }
                placeholder="Article content..."
              />
            </div>
            <Button
              onClick={() => addBlogMutation.mutate()}
              disabled={addBlogMutation.isPending}
              className="w-full bg-accent hover:bg-accent/90 text-white"
            >
              {addBlogMutation.isPending ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Plus className="w-4 h-4 mr-2" />
              )}
              Add Post
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Material Modal */}
      <Dialog open={matOpen} onOpenChange={setMatOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Add Study Material</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <Label>Title</Label>
              <Input
                value={matForm.title}
                onChange={(e) =>
                  setMatForm((f) => ({ ...f, title: e.target.value }))
                }
                placeholder="Material title"
              />
            </div>
            <div>
              <Label>Category</Label>
              <Select
                value={matForm.category}
                onValueChange={(v) =>
                  setMatForm((f) => ({ ...f, category: v }))
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Government Exams">
                    Government Exams
                  </SelectItem>
                  <SelectItem value="Computer Operator">
                    Computer Operator
                  </SelectItem>
                  <SelectItem value="General Knowledge">
                    General Knowledge
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Description</Label>
              <Textarea
                rows={3}
                value={matForm.description}
                onChange={(e) =>
                  setMatForm((f) => ({ ...f, description: e.target.value }))
                }
              />
            </div>
            <div>
              <Label>File URL</Label>
              <Input
                value={matForm.fileUrl}
                onChange={(e) =>
                  setMatForm((f) => ({ ...f, fileUrl: e.target.value }))
                }
                placeholder="https://..."
              />
            </div>
            <div className="flex items-center gap-3">
              <Switch
                checked={matForm.isFree}
                onCheckedChange={(v) =>
                  setMatForm((f) => ({ ...f, isFree: v }))
                }
              />
              <Label>{matForm.isFree ? "Free Access" : "Premium Only"}</Label>
            </div>
            <Button
              onClick={() => addMatMutation.mutate()}
              disabled={addMatMutation.isPending}
              className="w-full bg-accent hover:bg-accent/90 text-white"
            >
              {addMatMutation.isPending ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Plus className="w-4 h-4 mr-2" />
              )}
              Add Material
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Quiz Question Modal */}
      <Dialog open={quizOpen} onOpenChange={setQuizOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Add Quiz Question</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <Label>Category</Label>
              <Select
                value={quizForm.category}
                onValueChange={(v) =>
                  setQuizForm((f) => ({ ...f, category: v }))
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="GK">General Knowledge</SelectItem>
                  <SelectItem value="Computer">Computer</SelectItem>
                  <SelectItem value="Government Exams">
                    Government Exams
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Question</Label>
              <Textarea
                rows={3}
                value={quizForm.question}
                onChange={(e) =>
                  setQuizForm((f) => ({ ...f, question: e.target.value }))
                }
              />
            </div>
            {quizForm.options.map((opt, idx) => (
              <div key={["A", "B", "C", "D"][idx]}>
                <Label>Option {["A", "B", "C", "D"][idx]}</Label>
                <Input
                  value={opt}
                  onChange={(e) =>
                    setQuizForm((f) => ({
                      ...f,
                      options: f.options.map((o, i) =>
                        i === idx ? e.target.value : o,
                      ),
                    }))
                  }
                />
              </div>
            ))}
            <div>
              <Label>Correct Answer</Label>
              <Select
                value={String(quizForm.correctIndex)}
                onValueChange={(v) =>
                  setQuizForm((f) => ({ ...f, correctIndex: Number(v) }))
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {["A", "B", "C", "D"].map((l, i) => (
                    <SelectItem key={l} value={String(i)}>
                      Option {l}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Explanation (optional)</Label>
              <Input
                value={quizForm.explanation}
                onChange={(e) =>
                  setQuizForm((f) => ({ ...f, explanation: e.target.value }))
                }
              />
            </div>
            <Button
              onClick={() => addQuizMutation.mutate()}
              disabled={addQuizMutation.isPending}
              className="w-full bg-accent hover:bg-accent/90 text-white"
            >
              {addQuizMutation.isPending ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Plus className="w-4 h-4 mr-2" />
              )}
              Add Question
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
