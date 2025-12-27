import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AudioRecorder } from "@/components/AudioRecorder";
import { Loader2, ArrowLeft, CheckCircle2 } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useLocation, useRoute } from "wouter";
import { useEffect, useState } from "react";
import { storagePut } from "@/lib/storage";

export default function Record() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const [match, params] = useRoute("/record/:themeId");
  const themeId = params?.themeId ? parseInt(params.themeId) : null;

  const [isUploading, setIsUploading] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState(false);

  const themeQuery = trpc.themes.getById.useQuery(
    { id: themeId! },
    { enabled: !!themeId }
  );
  const questionsQuery = trpc.questions.listByTheme.useQuery(
    { themeId: themeId! },
    { enabled: !!themeId }
  );
  const createRecordingMutation = trpc.recordings.create.useMutation();

  useEffect(() => {
    if (!user) {
      setLocation("/");
    }
  }, [user, setLocation]);

  if (!user || !themeId) return null;

  const handleRecordingComplete = async (blob: Blob, duration: number) => {
    setIsUploading(true);
    try {
      // Upload to S3
      const fileName = `${user.id}-theme-${themeId}-${Date.now()}.mp3`;
      const { url, key } = await storagePut(fileName, blob, "audio/mp3");

      // Save recording metadata
      await createRecordingMutation.mutateAsync({
        themeId,
        s3Key: key,
        s3Url: url,
        duration,
        fileSize: blob.size,
      });

      setUploadSuccess(true);
      setTimeout(() => {
        setLocation("/dashboard");
      }, 2000);
    } catch (error) {
      console.error("Error uploading recording:", error);
      alert("Ошибка при загрузке записи. Пожалуйста, попробуйте снова.");
    } finally {
      setIsUploading(false);
    }
  };

  if (themeQuery.isLoading || questionsQuery.isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background to-muted">
        <Loader2 className="animate-spin w-8 h-8 text-primary" />
      </div>
    );
  }

  if (!themeQuery.data) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background to-muted">
        <div className="container mx-auto px-4 py-8">
          <Button
            variant="outline"
            onClick={() => setLocation("/dashboard")}
            className="gap-2 mb-8"
          >
            <ArrowLeft className="w-4 h-4" />
            Вернуться на панель
          </Button>
          <Card className="border-border/50">
            <CardContent className="py-12 text-center">
              <p className="text-muted-foreground">Тема не найдена</p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <Button
          variant="outline"
          onClick={() => setLocation("/dashboard")}
          className="gap-2 mb-8"
        >
          <ArrowLeft className="w-4 h-4" />
          Вернуться на панель
        </Button>

        <div className="max-w-2xl mx-auto">
          {/* Theme Title */}
          <div className="mb-8">
            <h1 className="text-4xl font-serif font-bold text-foreground mb-2">
              {themeQuery.data.title}
            </h1>
            {themeQuery.data.description && (
              <p className="text-muted-foreground">
                {themeQuery.data.description}
              </p>
            )}
          </div>

          {/* Questions */}
          {questionsQuery.data && questionsQuery.data.length > 0 && (
            <div className="mb-8 space-y-4">
              <h2 className="text-lg font-semibold text-foreground">
                Вопросы для ответа:
              </h2>
              {questionsQuery.data.map((question) => (
                <Card key={question.id} className="border-border/50 bg-card/50">
                  <CardContent className="py-4">
                    <p className="text-foreground">{question.text}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {/* Success Message */}
          {uploadSuccess && (
            <Card className="border-green-500/50 bg-green-50 dark:bg-green-950 mb-8">
              <CardContent className="py-4 flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5 text-green-600" />
                <div>
                  <p className="font-medium text-green-900 dark:text-green-100">
                    Запись успешно сохранена!
                  </p>
                  <p className="text-sm text-green-800 dark:text-green-200">
                    Переход на панель...
                  </p>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Audio Recorder */}
          {!uploadSuccess && (
            <AudioRecorder
              onRecordingComplete={handleRecordingComplete}
              isUploading={isUploading}
            />
          )}
        </div>
      </div>
    </div>
  );
}
