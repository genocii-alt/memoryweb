import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Loader2, Lock, ArrowLeft } from "lucide-react";
import { useLocation } from "wouter";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";

export default function AdminLogin() {
  const { user, loading, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();
  const [adminPassword, setAdminPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const verifyAdminMutation = trpc.admin.verifyPassword.useMutation();

  useEffect(() => {
    // Если пользователь уже вошел и он администратор, перенаправить на админ-панель
    if (isAuthenticated && user?.role === "admin") {
      setLocation("/admin");
    }
    // Если пользователь вошел, но не администратор, перенаправить на дашборд
    if (isAuthenticated && user?.role !== "admin") {
      setLocation("/dashboard");
    }
  }, [isAuthenticated, user, setLocation]);

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!adminPassword.trim()) {
      toast.error("Пожалуйста, введите пароль администратора");
      return;
    }

    setIsSubmitting(true);
    try {
      await verifyAdminMutation.mutateAsync({ password: adminPassword });
      toast.success("Вы вошли как администратор");
      setLocation("/admin");
    } catch (error: any) {
      toast.error(error?.message || "Неверный пароль администратора");
      setAdminPassword("");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background to-muted">
        <Loader2 className="animate-spin w-8 h-8 text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted">
      <div className="container mx-auto px-4 py-12 md:py-24">
        <div className="max-w-md mx-auto">
          {/* Back Button */}
          <Button
            variant="outline"
            onClick={() => setLocation("/")}
            className="gap-2 mb-8"
          >
            <ArrowLeft className="w-4 h-4" />
            Вернуться на главную
          </Button>

          {/* Login Card */}
          <Card className="border-border/50 shadow-lg">
            <CardHeader className="text-center">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-primary/10 mx-auto mb-4">
                <Lock className="w-6 h-6 text-primary" />
              </div>
              <CardTitle className="text-2xl">Вход администратора</CardTitle>
              <p className="text-sm text-muted-foreground mt-2">
                Введите пароль для доступа к админ-панели
              </p>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleAdminLogin} className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-foreground">
                    Пароль администратора
                  </label>
                  <Input
                    type="password"
                    value={adminPassword}
                    onChange={(e) => setAdminPassword(e.target.value)}
                    placeholder="Введите пароль"
                    className="mt-1"
                    disabled={isSubmitting}
                    autoFocus
                  />
                </div>

                <Button
                  type="submit"
                  className="w-full gap-2"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Проверка...
                    </>
                  ) : (
                    <>
                      <Lock className="w-4 h-4" />
                      Войти как администратор
                    </>
                  )}
                </Button>
              </form>

              <div className="mt-6 p-4 bg-muted rounded-lg">
                <p className="text-xs text-muted-foreground">
                  💡 <strong>Подсказка:</strong> Пароль администратора был предоставлен при настройке системы.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
