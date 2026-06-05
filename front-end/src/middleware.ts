// src/middleware.ts

import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

export function middleware(request: NextRequest) {
  const forwarded = request.headers.get("x-forwarded-for");
  const ip =
    forwarded?.split(",")[0] ||
    request.headers.get("x-real-ip") ||
    "IP não encontrado";

  const authToken = request.cookies.get("auth_token")?.value;

  const loginPath = "/Login";
  const isPublicRoute = request.nextUrl.pathname.startsWith(loginPath);

  // --- Lógica de Redirecionamento ---

  // 1. Se o usuário NÃO está autenticado e tenta acessar uma rota protegida...
  if (!authToken && !isPublicRoute) {
    const loginUrl = new URL(loginPath, request.url);
    loginUrl.searchParams.set("from", request.nextUrl.pathname);
    return NextResponse.redirect(loginUrl);
  }

  // 2. Se o usuário JÁ ESTÁ autenticado e tenta acessar a página de login...
  if (authToken && isPublicRoute) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  // --- Modificação da Resposta ---

  // Se a requisição passou pelas verificações, permite que ela continue.
  const response = NextResponse.next();

  // Isso aumenta a proteção contra ataques como clickjacking e XSS.
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("X-XSS-Protection", "1; mode=block");

  // Isso disponibiliza o IP do usuário para o seu interceptor do Axios no lado do cliente.
  response.cookies.set("ip", ip, {
    path: "/",
    httpOnly: false, // Necessário para ser lido pelo JavaScript do interceptor
  });

  return response;
}

// O 'matcher' continua o mesmo, otimizado para rodar apenas nas páginas relevantes.
export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
