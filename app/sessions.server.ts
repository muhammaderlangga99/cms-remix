import { createCookieSessionStorage } from "react-router";

// Konfigurasi cookie session yang aman untuk menyimpan token Directus.
// Komentar menggunakan bahasa Indonesia sesuai permintaan.
const sessionSecret = process.env.SESSION_SECRET;

if (!sessionSecret) {
  console.warn(
    "SESSION_SECRET belum diatur. Set environment variable ini di production untuk keamanan.",
  );
}

export const sessionStorage = createCookieSessionStorage({
  cookie: {
    name: "__directus_session",
    httpOnly: true,
    path: "/",
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    secrets: [sessionSecret ?? "dev-secret"],
    maxAge: 60 * 60 * 24 * 7, // 7 hari
  },
});

export function getSession(request: Request) {
  const cookie = request.headers.get("Cookie");
  return sessionStorage.getSession(cookie);
}

export const { commitSession, destroySession } = sessionStorage;
