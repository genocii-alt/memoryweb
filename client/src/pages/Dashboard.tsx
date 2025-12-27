import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, Mic, CheckCircle2, Circle, LogOut, Settings, Download, Play } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useLocation } from "wouter";
import { useEffect } from "react";

export default function Dashboard() {
  const { user, logout } = useAuth();
  const [, setLocation] = useLocation();

  const themesQuery = trpc.themes.list.useQuery();
  const recordingsQuery = trpc.recordings.list.useQuery();

  useEffect(() => {
    if (!user) {
      setLocation("/");
    }
  }, [user, setLocation]);

  const handleLogout = async () => {
    await logout();
    setLocation("/");
  };

  const handleRecordClick = (themeId: number) => {
    setLocation(`/record/${themeId}`);
  };

  const handlePlayClick = (recordingUrl: string) => {
    window.open(recordingUrl, "_blank");
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-12">
          <div>
            <h1 className="text-4xl font-serif font-bold text-foreground mb-2">
              Добро пожаловать, {user.name}
            </h1>
            <p className="text-muted-foreground">
              Записывайте голосовые ответы на важные вопросы
            </p>
          </div>
          <div className="flex gap-3">
            {user.role === "admin" && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setLocation("/admin")}
                className="gap-2"
              >
                <Settings className="w-4 h-4" />
                Администратор
              </Button>
            )}
            <Button
              variant="outline"
              size="sm"
              onClick={handleLogout}
              className="gap-2"
            >
              <LogOut className="w-4 h-4" />
              Выход
            </Button>
          </div>
        </div>

        {/* Themes Grid */}
        <div className="mb-12">
          <h2 className="text-2xl font-serif font-bold mb-6 text-foreground">
            Ваши темы
          </h2>

          {themesQuery.isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="animate-spin w-8 h-8 text-primary" />
            </div>
          ) : themesQuery.data && themesQuery.data.length > 0 ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {themesQuery.data.map((theme) => {
                const recording = recordingsQuery.data?.find(
                  (r) => r.themeId === theme.id
                );
                const isRecorded = !!recording;

                return (
                  <Card
                    key={theme.id}
                    className="border-border/50 shadow-sm hover:shadow-md transition-all hover:border-primary/50"
                  >
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <CardTitle className="text-lg">{theme.title}</CardTitle>
                          {theme.description && (
                            <CardDescription className="mt-2">
                              {theme.description}
                            </CardDescription>
                          )}
                        </div>
                        {isRecorded ? (
                          <CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0 ml-2" />
                        ) : (
                          <Circle className="w-5 h-5 text-muted-foreground flex-shrink-0 ml-2" />
                        )}
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          className="flex-1 gap-2"
                          onClick={() => handleRecordClick(theme.id)}
                        >
                          <Mic className="w-4 h-4" />
                          {isRecorded ? "Переписать" : "Записать"}
                        </Button>
                        {isRecorded && recording && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handlePlayClick(recording.s3Url)}
                            className="gap-2"
                          >
                            <Play className="w-4 h-4" />
                          </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          ) : (
            <Card className="border-border/50">
              <CardContent className="py-12 text-center">
                <p className="text-muted-foreground">
                  Нет доступных тем. Пожалуйста, свяжитесь с администратором.
                </p>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Recordings List */}
        {recordingsQuery.data && recordingsQuery.data.length > 0 && (
          <div>
            <h2 className="text-2xl font-serif font-bold mb-6 text-foreground">
              Ваши записи
            </h2>
            <div className="space-y-4">
              {recordingsQuery.data.map((recording) => {
                const theme = themesQuery.data?.find(
                  (t) => t.id === recording.themeId
                );
                return (
                  <Card key={recording.id} className="border-border/50">
                    <CardContent className="py-4 flex items-center justify-between">
                      <div>
                        <p className="font-medium text-foreground">
                          {theme?.title}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {new Date(recording.createdAt).toLocaleDateString("ru-RU")}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handlePlayClick(recording.s3Url)}
                          className="gap-2"
                        >
                          <Play className="w-4 h-4" />
                          Слушать
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            const a = document.createElement("a");
                            a.href = recording.s3Url;
                            a.download = `${theme?.title || "запись"}.mp3`;
                            a.click();
                          }}
                          className="gap-2"
                        >
                          <Download className="w-4 h-4" />
                          Скачать
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
