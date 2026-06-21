"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckSquare, Palette, Zap, Shield } from "lucide-react";

export default function StyleTestPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 p-6">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center space-y-4">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-primary/10 rounded-2xl mb-4">
            <CheckSquare className="w-8 h-8 text-primary" />
          </div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
            TaskFlow Style Test
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Test de l'interface utilisateur et des styles TailwindCSS
          </p>
        </div>

        {/* Cards Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Card 1 */}
          <Card className="group hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
            <CardHeader className="space-y-1">
              <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/20 rounded-lg flex items-center justify-center mb-2">
                <Palette className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              </div>
              <CardTitle className="text-xl">Interface Moderne</CardTitle>
              <CardDescription>
                Design épuré avec TailwindCSS et shadcn/ui
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button className="w-full group-hover:bg-primary/90 transition-colors">
                Tester
              </Button>
            </CardContent>
          </Card>

          {/* Card 2 */}
          <Card className="group hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
            <CardHeader className="space-y-1">
              <div className="w-10 h-10 bg-green-100 dark:bg-green-900/20 rounded-lg flex items-center justify-center mb-2">
                <Zap className="w-5 h-5 text-green-600 dark:text-green-400" />
              </div>
              <CardTitle className="text-xl">Performance</CardTitle>
              <CardDescription>
                Application rapide et responsive
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button variant="secondary" className="w-full">
                Analyser
              </Button>
            </CardContent>
          </Card>

          {/* Card 3 */}
          <Card className="group hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
            <CardHeader className="space-y-1">
              <div className="w-10 h-10 bg-purple-100 dark:bg-purple-900/20 rounded-lg flex items-center justify-center mb-2">
                <Shield className="w-5 h-5 text-purple-600 dark:text-purple-400" />
              </div>
              <CardTitle className="text-xl">Sécurité</CardTitle>
              <CardDescription>
                Authentification et protection des données
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button variant="outline" className="w-full">
                Vérifier
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Color Palette Test */}
        <Card>
          <CardHeader>
            <CardTitle>Palette de Couleurs</CardTitle>
            <CardDescription>Test des variables CSS et thèmes</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="space-y-2">
                <div className="w-full h-12 bg-primary rounded-lg"></div>
                <p className="text-sm text-center">Primary</p>
              </div>
              <div className="space-y-2">
                <div className="w-full h-12 bg-secondary rounded-lg"></div>
                <p className="text-sm text-center">Secondary</p>
              </div>
              <div className="space-y-2">
                <div className="w-full h-12 bg-muted rounded-lg"></div>
                <p className="text-sm text-center">Muted</p>
              </div>
              <div className="space-y-2">
                <div className="w-full h-12 bg-accent rounded-lg"></div>
                <p className="text-sm text-center">Accent</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Buttons Test */}
        <Card>
          <CardHeader>
            <CardTitle>Composants UI</CardTitle>
            <CardDescription>Test des boutons et interactions</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-4">
              <Button>Default</Button>
              <Button variant="secondary">Secondary</Button>
              <Button variant="outline">Outline</Button>
              <Button variant="ghost">Ghost</Button>
              <Button variant="destructive">Destructive</Button>
              <Button size="sm">Small</Button>
              <Button size="lg">Large</Button>
            </div>
          </CardContent>
        </Card>

        {/* Navigation */}
        <div className="text-center">
          <Button 
            variant="outline" 
            size="lg"
            onClick={() => window.location.href = '/auth/login'}
            className="mr-4"
          >
            ← Retour Login
          </Button>
          <Button 
            size="lg"
            onClick={() => window.location.href = '/dashboard'}
          >
            Dashboard →
          </Button>
        </div>
      </div>
    </div>
  );
}