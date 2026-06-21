"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/hooks/useAuthStore";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, CheckSquare, ArrowRight, Sparkles } from "lucide-react";

export default function HomePage() {
  const router = useRouter();
  const { isAuthenticated, checkAuth } = useAuthStore();

  useEffect(() => {
    checkAuth();
    
    // Redirection après vérification de l'auth
    const timer = setTimeout(() => {
      if (isAuthenticated) {
        router.push("/dashboard");
      }
    }, 2000);

    return () => clearTimeout(timer);
  }, [isAuthenticated, router, checkAuth]);

  if (isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-indigo-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
        <div className="text-center space-y-6">
          <div className="mx-auto w-16 h-16 bg-primary/10 rounded-lg flex items-center justify-center">
            <CheckSquare className="w-8 h-8 text-primary animate-pulse" />
          </div>
          
          <div className="space-y-2">
            <h1 className="text-2xl font-bold">Redirection vers le Dashboard...</h1>
            <p className="text-muted-foreground">Vous êtes connecté !</p>
          </div>
          
          <div className="flex items-center justify-center">
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="flex items-center justify-center min-h-screen p-6">
        <div className="max-w-md w-full space-y-8">
          <div className="text-center space-y-6">
            <div className="mx-auto w-20 h-20 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-2xl flex items-center justify-center shadow-lg">
              <CheckSquare className="w-10 h-10 text-white" />
            </div>
            
            <div className="space-y-3">
              <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                TaskFlow
              </h1>
              <p className="text-xl text-muted-foreground">
                Gérez vos tâches avec style et efficacité
              </p>
            </div>

            <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
              <Sparkles className="w-4 h-4" />
              <span>Interface moderne et intuitive</span>
            </div>
          </div>

          <Card className="border-0 shadow-xl">
            <CardHeader className="text-center">
              <CardTitle>Commencer</CardTitle>
              <CardDescription>
                Connectez-vous ou créez un compte pour accéder à vos tâches
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Button 
                onClick={() => router.push('/auth/login')}
                className="w-full h-12 text-lg"
                size="lg"
              >
                Se connecter
                <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
              
              <Button 
                onClick={() => router.push('/auth/signup')}
                variant="outline"
                className="w-full h-12 text-lg"
                size="lg"
              >
                Créer un compte
              </Button>

              <div className="pt-4 border-t">
                <p className="text-xs text-center text-muted-foreground mb-3">
                  Démo disponible avec :
                </p>
                <div className="bg-muted/50 rounded-lg p-3 space-y-1">
                  <div className="text-xs"><strong>Email:</strong> user@example.com</div>
                  <div className="text-xs"><strong>Mot de passe:</strong> password123</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="text-center">
            <Button 
              variant="ghost" 
              size="sm"
              onClick={() => router.push('/test-style')}
              className="text-muted-foreground hover:text-foreground"
            >
              Tester l'interface
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}