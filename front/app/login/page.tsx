"use client";

import { useEffect } from "react";
import ThemeToggle from "@/components/thema";

export default function LoginPage() {

  // 🔴 LOGOUT AUTOMÁTICO AL CARGAR LOGIN
  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/logout`, {
      method: "POST",
      credentials: "include",
    });
  }, []);
  

  async function handleLogin(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const form = event.currentTarget;
    const email = (form.elements.namedItem("email") as HTMLInputElement).value;
    const password = (form.elements.namedItem("password") as HTMLInputElement).value;

    const apiUrl = process.env.NEXT_PUBLIC_API_URL;

    try {
      const res = await fetch(`${apiUrl}/api/login`, {
        method: "POST",
        credentials: "include", // 🔴 CLAVE PARA COOKIES
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      console.log("Respuesta login:", data);
      if (!res.ok) {
        alert(data.message || "Login incorrecto");
        return;
      }



      switch (data.user.rol) {
        case "administrador":
          window.location.href = "/admin";
          break;
        case "profesor":
          window.location.href = "/profesor";
          break;
        case "editor":
          window.location.href = "/editor";
          break;
        default:
          window.location.href = "/login";
      }

    } catch (error) {
      console.error("Error de conexión:", error);
      alert("No se pudo conectar con el servidor");
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex flex-col transition-colors">

      {/* Header */}
      <header className="p-6 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <div className="w-5 h-5 bg-blue-600 rounded-sm rotate-45"></div>
          <span className="font-semibold text-lg dark:text-white">
            Alonso Cano
          </span>
        </div>

        <ThemeToggle />
      </header>

      {/* Form */}
      <main className="flex-1 flex justify-center items-center">
        <div className="w-full max-w-md bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md transition-colors">
          <h1 className="text-2xl font-bold text-center dark:text-white">
            Welcome Back
          </h1>
          <p className="text-center text-gray-500 dark:text-gray-400 text-sm">
            Sign in to access the Teacher&apos;s Room
          </p>

          <form onSubmit={handleLogin} className="mt-6 flex flex-col gap-4">

            <input
              name="email"
              type="text"
              placeholder="Username or Email"
              required
              className="w-full px-4 py-3 rounded-lg bg-gray-100 dark:bg-gray-700 dark:text-white border border-gray-200 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />

            <input
              name="password"
              type="password"
              placeholder="Password"
              required
              className="w-full px-4 py-3 rounded-lg bg-gray-100 dark:bg-gray-700 dark:text-white border border-gray-200 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />

            <div className="text-right">
              <a
                href="#"
                className="text-sm text-blue-600 dark:text-blue-400 hover:underline"
              >
                Forgot Password?
              </a>
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition"
            >
              Login
            </button>

          </form>
        </div>
      </main>
    </div>
  );
}
