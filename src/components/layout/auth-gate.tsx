"use client";

import { useEffect, useState } from "react";
import { Lock, User, LogIn } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";

const AUTH_KEY = "sonkei_auth_user";

export function AuthGate({ children }: { children: React.ReactNode }) {
  const [autenticado, setAutenticado] = useState(false);
  const [verificado, setVerificado] = useState(false);
  const [usuario, setUsuario] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");

  useEffect(() => {
    try {
      const salvo = localStorage.getItem(AUTH_KEY);
      if (salvo === "monica") {
        setAutenticado(true);
      }
    } catch {
      // ignora
    } finally {
      setVerificado(true);
    }
  }, []);

  function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    if (usuario.trim().toLowerCase() === "monica" && senha === "pitabjj") {
      localStorage.setItem(AUTH_KEY, "monica");
      setAutenticado(true);
      setErro("");
    } else {
      setErro("Usuário ou senha inválidos.");
    }
  }

  if (!verificado) return null;

  if (autenticado) {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#FAFAFA] dark:bg-[#0E1114] p-4">
      <div className="w-full max-w-sm rounded-2xl bg-white border border-[#E5E7EB] p-6 shadow-sm space-y-4">
        <div className="text-center space-y-1">
          <img
            src="/images/logo-sonkei.png"
            alt="SONKEI Brazilian Jiu-Jitsu"
            className="w-full max-h-24 mx-auto object-contain block dark:hidden"
          />
          <img
            src="/images/logo-sonkei-dark.png"
            alt="SONKEI Brazilian Jiu-Jitsu"
            className="w-full max-h-24 mx-auto object-contain hidden dark:block"
          />
          <p className="text-xs text-[#71717A]">
            Acesse o painel de gestão da confecção
          </p>
        </div>

        <form onSubmit={handleLogin} className="space-y-3">
          <div>
            <Label>Usuário</Label>
            <div className="relative">
              <User className="h-4 w-4 text-[#A1A1AA] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <Input
                required
                autoComplete="username"
                value={usuario}
                onChange={(e) => setUsuario(e.target.value)}
                placeholder="Digite seu usuário"
                className="pl-10"
              />
            </div>
          </div>

          <div>
            <Label>Senha</Label>
            <div className="relative">
              <Lock className="h-4 w-4 text-[#A1A1AA] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <Input
                required
                type="password"
                autoComplete="current-password"
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                placeholder="Digite sua senha"
                className="pl-10"
              />
            </div>
          </div>

          {erro && (
            <p className="text-xs font-medium text-red-600 text-center">
              {erro}
            </p>
          )}

          <Button type="submit" className="w-full">
            <LogIn className="h-4 w-4" />
            Entrar
          </Button>
        </form>
      </div>
    </div>
  );
}
