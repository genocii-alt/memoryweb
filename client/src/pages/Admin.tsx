import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, Plus, Edit2, Trash2, ArrowLeft, X, Music } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useLocation } from "wouter";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { AdminRecordingsList } from "@/components/AdminRecordingsList";

interface EditingTheme {
  id?: number;
  title: string;
  description: string | null;
}

interface EditingQuestion {
  id?: number;
  themeId: number;
  text: string;
}

export default function Admin() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const [activeTab, setActiveTab] = useState<"themes" | "recordings">("themes");

  const [editingTheme, setEditingTheme] = useState<EditingTheme | null>(null);
  const [editingQuestion, setEditingQuestion] = useState<EditingQuestion | null>(null);

  const themesQuery = trpc.themes.list.useQuery();
  const createThemeMutation = trpc.themes.create.useMutation();
  const updateThemeMutation = trpc.themes.update.useMutation();
  const deleteThemeMutation = trpc.themes.delete.useMutation();

  const createQuestionMutation = trpc.questions.create.useMutation();
  const updateQuestionMutation = trpc.questions.update.useMutation();
  const deleteQuestionMutation = trpc.questions.delete.useMutation();

  const questionsQuery = trpc.questions.listByTheme.useQuery(
    { themeId: editingQuestion?.themeId || 0 },
    { enabled: !!editingQuestion?.themeId }
  );

  useEffect(() => {
    if (!user || user.role !== "admin") {
      setLocation("/dashboard");
    }
  }, [user, setLocation]);

  if (!user || user.role !== "admin") return null;

  const handleSaveTheme = async () => {
    if (!editingTheme?.title) {
      toast.error("Название темы обязательно");
      return;
    }

    try {
      if (editingTheme.id) {
        await updateThemeMutation.mutateAsync({
          id: editingTheme.id,
          title: editingTheme.title,
          description: editingTheme.description || undefined,
        });
        toast.success("Тема обновлена");
      } else {
        await createThemeMutation.mutateAsync({
          title: editingTheme.title,
          description: editingTheme.description || undefined,
        });
        toast.success("Тема создана");
      }
      setEditingTheme(null);
      themesQuery.refetch();
    } catch (error) {
      toast.error("Ошибка при сохранении темы");
    }
  };

  const handleDeleteTheme = async (id: number) => {
    if (!confirm("Вы уверены, что хотите удалить эту тему?")) return;

    try {
      await deleteThemeMutation.mutateAsync({ id });
      toast.success("Тема удалена");
      themesQuery.refetch();
    } catch (error) {
      toast.error("Ошибка при удалении темы");
    }
  };

  const handleSaveQuestion = async () => {
    if (!editingQuestion?.text) {
      toast.error("Текст вопроса обязателен");
      return;
    }

    try {
      if (editingQuestion.id) {
        await updateQuestionMutation.mutateAsync({
          id: editingQuestion.id,
          text: editingQuestion.text,
        });
        toast.success("Вопрос обновлен");
      } else {
        await createQuestionMutation.mutateAsync({
          themeId: editingQuestion.themeId,
          text: editingQuestion.text,
        });
        toast.success("Вопрос создан");
      }
      setEditingQuestion(null);
      questionsQuery.refetch();
    } catch (error) {
      toast.error("Ошибка при сохранении вопроса");
    }
  };

  const handleDeleteQuestion = async (id: number) => {
    if (!confirm("Вы уверены, что хотите удалить этот вопрос?")) return;

    try {
      await deleteQuestionMutation.mutateAsync({ id });
      toast.success("Вопрос удален");
      questionsQuery.refetch();
    } catch (error) {
      toast.error("Ошибка при удалении вопроса");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-12">
          <div>
            <h1 className="text-4xl font-serif font-bold text-foreground mb-2">
              Админ-панель
            </h1>
            <p className="text-muted-foreground">
              Управление темами и вопросами
            </p>
          </div>
          <Button
            variant="outline"
            onClick={() => setLocation("/dashboard")}
            className="gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Вернуться на панель
          </Button>
        </div>

        {/* Tabs */}
        <div className="flex gap-4 mb-8 border-b border-border/50">
          <button
            onClick={() => setActiveTab("themes")}
            className={`pb-3 px-4 font-medium transition-colors ${
              activeTab === "themes"
                ? "text-primary border-b-2 border-primary"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Темы и вопросы
          </button>
          <button
            onClick={() => setActiveTab("recordings")}
            className={`pb-3 px-4 font-medium transition-colors flex items-center gap-2 ${
              activeTab === "recordings"
                ? "text-primary border-b-2 border-primary"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Music className="w-4 h-4" />
            Записи пользователей
          </button>
        </div>

        {/* Themes Tab */}
        {activeTab === "themes" && (
          <div className="grid lg:grid-cols-2 gap-8">
            {/* Themes Section */}
            <div>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-serif font-bold text-foreground">
                  Темы
                </h2>
                <Button
                  size="sm"
                  onClick={() => setEditingTheme({ title: "", description: "" })}
                  className="gap-2"
                >
                  <Plus className="w-4 h-4" />
                  Добавить тему
                </Button>
              </div>

              {editingTheme && (
                <Card className="border-primary/50 mb-6">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle>
                        {editingTheme.id ? "Редактировать тему" : "Новая тема"}
                      </CardTitle>
                      <button
                        onClick={() => setEditingTheme(null)}
                        className="text-muted-foreground hover:text-foreground"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <label className="text-sm font-medium text-foreground">
                        Название
                      </label>
                      <Input
                        value={editingTheme.title}
                        onChange={(e) =>
                          setEditingTheme({ ...editingTheme, title: e.target.value })
                        }
                        placeholder="Название темы"
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium text-foreground">
                        Описание
                      </label>
                      <Textarea
                        value={editingTheme.description || ""}
                        onChange={(e) =>
                          setEditingTheme({
                            ...editingTheme,
                            description: e.target.value,
                          })
                        }
                        placeholder="Описание темы"
                        className="mt-1"
                      />
                    </div>
                    <div className="flex gap-2">
                      <Button
                        onClick={handleSaveTheme}
                        disabled={createThemeMutation.isPending || updateThemeMutation.isPending}
                        className="flex-1"
                      >
                        {createThemeMutation.isPending || updateThemeMutation.isPending ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          "Сохранить"
                        )}
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => setEditingTheme(null)}
                        className="flex-1"
                      >
                        Отмена
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )}

              <div className="space-y-3">
                {themesQuery.isLoading ? (
                  <div className="flex justify-center py-8">
                    <Loader2 className="animate-spin w-6 h-6 text-primary" />
                  </div>
                ) : themesQuery.data?.map((theme) => (
                  <Card key={theme.id} className="border-border/50">
                    <CardContent className="py-4 flex items-center justify-between">
                      <div className="flex-1">
                        <p className="font-medium text-foreground">{theme.title}</p>
                        {theme.description && (
                          <p className="text-sm text-muted-foreground">
                            {theme.description}
                          </p>
                        )}
                      </div>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setEditingTheme(theme)}
                          className="gap-2"
                        >
                          <Edit2 className="w-4 h-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleDeleteTheme(theme.id)}
                          className="gap-2 text-destructive"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setEditingQuestion({ themeId: theme.id, text: "" })}
                          className="gap-2"
                        >
                          <Plus className="w-4 h-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>

            {/* Questions Section */}
            <div>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-serif font-bold text-foreground">
                  Вопросы
                </h2>
              </div>

              {editingQuestion && (
                <Card className="border-primary/50 mb-6">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle>
                        {editingQuestion.id ? "Редактировать вопрос" : "Новый вопрос"}
                      </CardTitle>
                      <button
                        onClick={() => setEditingQuestion(null)}
                        className="text-muted-foreground hover:text-foreground"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <label className="text-sm font-medium text-foreground">
                        Тема
                      </label>
                      <select
                        value={editingQuestion.themeId || ""}
                        onChange={(e) =>
                          setEditingQuestion({
                            ...editingQuestion,
                            themeId: parseInt(e.target.value),
                          })
                        }
                        className="w-full mt-1 px-3 py-2 border border-border rounded-md bg-background text-foreground"
                      >
                        <option value="">Выберите тему</option>
                        {themesQuery.data?.map((theme) => (
                          <option key={theme.id} value={theme.id}>
                            {theme.title}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-foreground">
                        Текст вопроса
                      </label>
                      <Textarea
                        value={editingQuestion.text}
                        onChange={(e) =>
                          setEditingQuestion({
                            ...editingQuestion,
                            text: e.target.value,
                          })
                        }
                        placeholder="Текст вопроса"
                        className="mt-1"
                      />
                    </div>
                    <div className="flex gap-2">
                      <Button
                        onClick={handleSaveQuestion}
                        disabled={
                          createQuestionMutation.isPending ||
                          updateQuestionMutation.isPending
                        }
                        className="flex-1"
                      >
                        {createQuestionMutation.isPending ||
                        updateQuestionMutation.isPending ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          "Сохранить"
                        )}
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => setEditingQuestion(null)}
                        className="flex-1"
                      >
                        Отмена
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )}

              {editingQuestion?.themeId ? (
                <div className="space-y-3">
                  {questionsQuery.isLoading ? (
                    <div className="flex justify-center py-8">
                      <Loader2 className="animate-spin w-6 h-6 text-primary" />
                    </div>
                  ) : questionsQuery.data?.map((question) => (
                    <Card key={question.id} className="border-border/50">
                      <CardContent className="py-4 flex items-center justify-between">
                        <p className="flex-1 text-foreground">{question.text}</p>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setEditingQuestion(question)}
                            className="gap-2"
                          >
                            <Edit2 className="w-4 h-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleDeleteQuestion(question.id)}
                            className="gap-2 text-destructive"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <Card className="border-border/50">
                  <CardContent className="py-12 text-center">
                    <p className="text-muted-foreground">
                      Выберите тему для просмотра или добавления вопросов
                    </p>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        )}

        {/* Recordings Tab */}
        {activeTab === "recordings" && <AdminRecordingsList />}
      </div>
    </div>
  );
}
