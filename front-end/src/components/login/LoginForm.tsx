"use client";

import fjs from "@/assets/logo.png";
import api from "@/lib/api";
import axios from "axios";
import { Lock, User } from "lucide-react";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import nookies from "nookies";
import { useState } from "react";
import { PulseLoader } from "react-spinners";

export default function LoginForm() {
  const [credentials, setCredentials] = useState({ user: "", password: "" });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const router = useRouter();
  const searchParams = useSearchParams();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      // --- ETAPA 1: AUTENTICAÇÃO ---
      const response = await api.get("/auth/authenticate", {
        params: {
          usuario: credentials.user,
          senha: credentials.password,
        },
      });
      console.log(response);

      if (response.status === 200) {
        const { auth_token } = response.data;

        const cookieOptions = {
          path: "/",
          maxAge: 60 * 60 * 4,
          sameSite: "lax" as const,
        };
        nookies.set(null, "auth_token", auth_token, cookieOptions);

        const redirectTo = searchParams?.get("from") || "/";
        router.push(redirectTo);
      }
    } catch (err) {
      console.error("Login error:", err);
      if (axios.isAxiosError(err)) {
        setError(
          err.response?.data?.message ||
            "Falha na autenticação. Verifique suas credenciais."
        );
      } else {
        setError("Erro inesperado ao tentar fazer login");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setCredentials((prev) => ({ ...prev, [name]: value }));
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-[#f8f9fa] to-[#e9ecef] flex flex-col md:flex-row">
      {/* Banner Lateral (sem alterações) */}
      <div className="md:w-1/2 bg-gradient-to-b from-[#A01D50] to-[#6a0d30] text-white p-8 flex flex-col justify-center items-center">
        <div className="max-w-md text-center">
          <Image
            src={fjs}
            width={150}
            height={150}
            alt="FJS"
            className="mx-auto mb-6"
            priority
          />
          <h1 className="text-3xl font-bold mb-4">Portal Sistemas</h1>
          <p className="text-lg opacity-90">
            Plataforma de integração para padronização e otimização dos
            processos
          </p>
        </div>
      </div>

      {/* Área de Login (sem alterações na UI, apenas na lógica) */}
      <div className="md:w-1/2 flex items-center justify-center p-8">
        <div className="w-full max-w-md bg-white rounded-xl shadow-lg p-8">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold text-gray-800">
              Acesse sua conta
            </h2>
            <p className="text-gray-600 mt-2">
              Utilize suas credenciais para acessar o sistema
            </p>
          </div>

          {error && (
            <div className="mb-6 p-3 bg-red-50 border border-red-200 text-red-600 rounded-lg text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-6">
            {/* Campo Usuário */}
            <div className="space-y-1">
              <label
                htmlFor="user"
                className="block text-sm font-medium text-gray-700"
              >
                Usuário
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <User className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  id="user"
                  name="user"
                  type="text"
                  value={credentials.user}
                  onChange={handleChange}
                  required
                  className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-[#A01D50] focus:border-[#A01D50]"
                  placeholder="Digite seu usuário"
                  disabled={isLoading}
                />
              </div>
            </div>

            {/* Campo Senha */}
            <div className="space-y-1">
              <label
                htmlFor="password"
                className="block text-sm font-medium text-gray-700"
              >
                Senha
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  id="password"
                  name="password"
                  type="password"
                  value={credentials.password}
                  onChange={handleChange}
                  required
                  className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-[#A01D50] focus:border-[#A01D50]"
                  placeholder="Digite sua senha"
                  disabled={isLoading}
                />
              </div>
            </div>

            {/* Botão Entrar */}
            <div>
              <button
                type="submit"
                disabled={isLoading}
                className={`w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-white font-medium focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#A01D50] ${
                  isLoading
                    ? "bg-[#A01D50]/80"
                    : "bg-[#A01D50] hover:bg-[#881943]"
                }`}
              >
                {isLoading ? (
                  <>
                    <PulseLoader size={8} color="#ffffff" className="mr-2" />
                    Autenticando...
                  </>
                ) : (
                  "Entrar"
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </main>
  );
}
