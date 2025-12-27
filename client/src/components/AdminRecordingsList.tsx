import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Loader2, Play, Download, Trash2, Search } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

export function AdminRecordingsList() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedThemeFilter, setSelectedThemeFilter] = useState<number | null>(null);

  const recordingsQuery = trpc.admin.getAllRecordings.useQuery();
  const usersQuery = trpc.admin.getAllUsers.useQuery();
  const themesQuery = trpc.themes.list.useQuery();

  const filteredRecordings = recordingsQuery.data?.filter((recording) => {
    const user = usersQuery.data?.find((u) => u.id === recording.userId);
    const theme = themesQuery.data?.find((t) => t.id === recording.themeId);

    const matchesSearch =
      !searchQuery ||
      user?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user?.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      theme?.title?.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesTheme = !selectedThemeFilter || recording.themeId === selectedThemeFilter;

    return matchesSearch && matchesTheme;
  });

  const handlePlayRecording = (url: string) => {
    window.open(url, "_blank");
  };

  const handleDownloadRecording = (url: string, themeName: string) => {
    const a = document.createElement("a");
    a.href = url;
    a.download = `${themeName}-${new Date().toISOString()}.mp3`;
    a.click();
  };

  if (recordingsQuery.isLoading || usersQuery.isLoading || themesQuery.isLoading) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 className="animate-spin w-8 h-8 text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Filters */}
      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <label className="text-sm font-medium text-foreground">Поиск по пользователю или теме</label>
          <div className="relative mt-1">
            <Search className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Введите имя, email или тему..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        <div>
          <label className="text-sm font-medium text-foreground">Фильтр по теме</label>
          <select
            value={selectedThemeFilter || ""}
            onChange={(e) => setSelectedThemeFilter(e.target.value ? parseInt(e.target.value) : null)}
            className="w-full mt-1 px-3 py-2 border border-border rounded-md bg-background text-foreground"
          >
            <option value="">Все темы</option>
            {themesQuery.data?.map((theme) => (
              <option key={theme.id} value={theme.id}>
                {theme.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Recordings List */}
      {filteredRecordings && filteredRecordings.length > 0 ? (
        <div className="space-y-3">
          {filteredRecordings.map((recording) => {
            const user = usersQuery.data?.find((u) => u.id === recording.userId);
            const theme = themesQuery.data?.find((t) => t.id === recording.themeId);

            return (
              <Card key={recording.id} className="border-border/50">
                <CardContent className="py-4">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <div>
                          <p className="font-medium text-foreground">{user?.name || "Неизвестный пользователь"}</p>
                          <p className="text-xs text-muted-foreground">{user?.email}</p>
                        </div>
                      </div>
                      <p className="text-sm text-foreground mb-1">
                        <strong>Тема:</strong> {theme?.title}
                      </p>
                      <div className="flex gap-4 text-xs text-muted-foreground">
                        <span>📅 {new Date(recording.createdAt).toLocaleDateString("ru-RU")}</span>
                        <span>⏱️ {Math.floor(recording.duration / 60)}:{String(recording.duration % 60).padStart(2, "0")}</span>
                        <span>📦 {(recording.fileSize / 1024 / 1024).toFixed(2)} MB</span>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handlePlayRecording(recording.s3Url)}
                        className="gap-2"
                        title="Прослушать запись"
                      >
                        <Play className="w-4 h-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleDownloadRecording(recording.s3Url, theme?.title || "запись")}
                        className="gap-2"
                        title="Скачать запись"
                      >
                        <Download className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      ) : (
        <Card className="border-border/50">
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground">Записей не найдено</p>
          </CardContent>
        </Card>
      )}

      {/* Statistics */}
      <Card className="border-border/50 bg-muted/50">
        <CardContent className="py-4">
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <p className="text-2xl font-bold text-primary">{filteredRecordings?.length || 0}</p>
              <p className="text-xs text-muted-foreground">Записей</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-primary">
                {new Set(filteredRecordings?.map((r) => r.userId)).size}
              </p>
              <p className="text-xs text-muted-foreground">Пользователей</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-primary">
                {(
                  (filteredRecordings?.reduce((sum, r) => sum + r.fileSize, 0) || 0) /
                  1024 /
                  1024
                ).toFixed(0)}
                MB
              </p>
              <p className="text-xs text-muted-foreground">Общий размер</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
