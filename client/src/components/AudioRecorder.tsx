import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Mic, Pause, Play, Square, Loader2 } from "lucide-react";

interface AudioRecorderProps {
  onRecordingComplete: (blob: Blob, duration: number) => void;
  isUploading?: boolean;
}

export function AudioRecorder({ onRecordingComplete, isUploading }: AudioRecorderProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [duration, setDuration] = useState(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        chunksRef.current.push(e.data);
      };

      mediaRecorder.start();
      setIsRecording(true);
      setDuration(0);

      timerRef.current = setInterval(() => {
        setDuration((d) => d + 1);
      }, 1000);
    } catch (error) {
      console.error("Error accessing microphone:", error);
      alert("Не удается получить доступ к микрофону. Пожалуйста, проверьте разрешения.");
    }
  };

  const pauseRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      if (isPaused) {
        mediaRecorderRef.current.resume();
        setIsPaused(false);
      } else {
        mediaRecorderRef.current.pause();
        setIsPaused(true);
      }
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      setIsPaused(false);

      if (timerRef.current) {
        clearInterval(timerRef.current);
      }

      mediaRecorderRef.current.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: "audio/mp3" });
        onRecordingComplete(blob, duration);

        if (streamRef.current) {
          streamRef.current.getTracks().forEach((track) => track.stop());
          streamRef.current = null;
        }
      };
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <Card className="border-border/50 shadow-sm">
      <CardHeader>
        <CardTitle className="text-lg">Запишите свой ответ</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          {/* Waveform Visualization */}
          <div className="bg-muted rounded-lg p-8 flex items-center justify-center min-h-[120px]">
            <div className="text-center">
              <div className="flex items-center justify-center gap-1 mb-4">
                {isRecording && (
                  <>
                    <div className="w-2 h-8 bg-primary rounded animate-pulse" />
                    <div className="w-2 h-6 bg-primary rounded animate-pulse delay-100" />
                    <div className="w-2 h-10 bg-primary rounded animate-pulse delay-200" />
                    <div className="w-2 h-7 bg-primary rounded animate-pulse delay-300" />
                    <div className="w-2 h-9 bg-primary rounded animate-pulse delay-500" />
                  </>
                )}
              </div>
              <div className="text-3xl font-mono font-bold text-primary">
                {formatTime(duration)}
              </div>
              <p className="text-sm text-muted-foreground mt-2">
                {isRecording ? (isPaused ? "Пауза" : "Идет запись...") : "Готово к записи"}
              </p>
            </div>
          </div>

          {/* Controls */}
          <div className="flex gap-3 justify-center">
            {!isRecording ? (
              <Button
                size="lg"
                onClick={startRecording}
                disabled={isUploading}
                className="gap-2"
              >
                <Mic className="w-5 h-5" />
                Начать запись
              </Button>
            ) : (
              <>
                <Button
                  size="lg"
                  variant="outline"
                  onClick={pauseRecording}
                  disabled={isUploading}
                  className="gap-2"
                >
                  {isPaused ? (
                    <>
                      <Play className="w-5 h-5" />
                      Продолжить
                    </>
                  ) : (
                    <>
                      <Pause className="w-5 h-5" />
                      Пауза
                    </>
                  )}
                </Button>
                <Button
                  size="lg"
                  onClick={stopRecording}
                  disabled={isUploading}
                  className="gap-2 bg-red-600 hover:bg-red-700"
                >
                  {isUploading ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Загрузка...
                    </>
                  ) : (
                    <>
                      <Square className="w-5 h-5" />
                      Остановить и сохранить
                    </>
                  )}
                </Button>
              </>
            )}
          </div>

          <p className="text-xs text-muted-foreground text-center">
            Нажмите "Начать запись", чтобы начать. Используйте "Пауза" для перерыва. Нажмите "Остановить и сохранить" когда закончите.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
