import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, Mic, LogOut, Settings } from "lucide-react";
import { getLoginUrl } from "@/const";
import { useLocation } from "wouter";
import { useEffect } from "react";

export default function Home() {
  const { user, loading, isAuthenticated, logout } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (isAuthenticated && user) {
      setLocation("/dashboard");
    }
  }, [isAuthenticated, user, setLocation]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background to-muted">
        <Loader2 className="animate-spin w-8 h-8 text-primary" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted">
        <div className="container mx-auto px-4 py-12 md:py-24">
          <div className="max-w-4xl mx-auto">
            {/* Header */}
            <div className="text-center mb-12 md:mb-20">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-6">
                <Mic className="w-8 h-8 text-primary" />
              </div>
              <h1 className="text-4xl md:text-6xl font-serif font-bold mb-4 text-foreground">
                Воспоминания
              </h1>
              <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
                Записывайте свой голос, сохраняйте свои истории. Делитесь своими воспоминаниями через голосовые ответы на важные вопросы.
              </p>
            </div>

            {/* Features Grid */}
            <div className="grid md:grid-cols-3 gap-6 mb-12">
              <Card className="border-border/50 shadow-sm hover:shadow-md transition-shadow">
                <CardHeader>
                  <CardTitle className="text-lg">Простая запись</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    Записывайте голосовые ответы с функциями паузы и возобновления. Не требуется технических знаний.
                  </p>
                </CardContent>
              </Card>

              <Card className="border-border/50 shadow-sm hover:shadow-md transition-shadow">
                <CardHeader>
                  <CardTitle className="text-lg">Организованные темы</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    Отвечайте на тщательно подобранные темы: воспоминания детства, отношения, традиции и многое другое.
                  </p>
                </CardContent>
              </Card>

              <Card className="border-border/50 shadow-sm hover:shadow-md transition-shadow">
                <CardHeader>
                  <CardTitle className="text-lg">Безопасное хранилище</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    Ваши записи безопасно хранятся в облаке. Скачивайте и слушайте в любое время.
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* CTA Button */}
            <div className="text-center space-y-4">
              <Button
                size="lg"
                className="bg-primary hover:bg-primary/90 text-primary-foreground px-8 py-6 text-lg"
                onClick={() => window.location.href = getLoginUrl()}
              >
                Начать
              </Button>
              <p className="text-sm text-muted-foreground">
                Зарегистрируйтесь или войдите, чтобы начать записывать свои воспоминания
              </p>
              
              {/* Admin Login Link */}
              <div className="pt-4 border-t border-border/50">
                <p className="text-xs text-muted-foreground mb-3">
                  Администратор?
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => window.location.href = '/admin-login'}
                  className="gap-2"
                >
                  <Settings className="w-4 h-4" />
                  Вход в админ-панель
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return null;
}
