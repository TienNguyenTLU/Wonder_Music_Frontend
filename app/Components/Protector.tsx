"use client";
import { useEffect, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import axiosClient from "../axios/axios";

type Props = {
  children: React.ReactNode;
  redirectTo?: string;
  requiredRole?: string;
};

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  return () => window.removeEventListener("storage", onChange);
}

function getSnapshot(): string | null {
  return typeof window === "undefined" ? null : localStorage.getItem("accessToken");
}

function getServerSnapshot(): string | undefined {
  return undefined;
}

export default function Protector({
  children,
  redirectTo = "/login",
  requiredRole,
}: Props) {
  const router = useRouter();
  const token = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const [authorized, setAuthorized] = useState(false);

  useEffect(() => {
    if (token === undefined) return;
    if (!token) {
      setAuthorized(false);
      router.replace(redirectTo);
      return;
    }

    let cancelled = false;
    axiosClient
      .get("/api/user/me")
      .then((res) => {
        if (cancelled) return;
        const data = (res as { data?: { roles?: string[] }; roles?: string[] })?.data ?? res;
        const roles: string[] = Array.isArray((data as { roles?: string[] })?.roles)
          ? (data as { roles: string[] }).roles
          : [];

        if (requiredRole) {
          const hasRole = roles.some(
            (r) => r.toUpperCase() === requiredRole.toUpperCase() ||
                   r.toUpperCase() === `ROLE_${requiredRole.toUpperCase()}`
          );
          if (!hasRole) {
            setAuthorized(false);
            router.replace("/home");
            return;
          }
        }
        setAuthorized(true);
      })
      .catch(() => {
        if (cancelled) return;
        localStorage.removeItem("accessToken");
        setAuthorized(false);
        router.replace(redirectTo);
      });

    return () => {
      cancelled = true;
    };
  }, [token, router, redirectTo, requiredRole]);

  if (token === undefined || !token || !authorized) {
    return (
      <div className="flex items-center justify-center h-screen bg-[#0c0c0c] text-zinc-400 text-sm">
        <p>Checking authentication...</p>
      </div>
    );
  }

  return <>{children}</>;
}

export function withProtector<P extends object>(
  Component: React.ComponentType<P>,
  redirectTo = "/login",
  requiredRole?: string
) {
  return function Wrapped(props: P) {
    return (
      <Protector redirectTo={redirectTo} requiredRole={requiredRole}>
        <Component {...props} />
      </Protector>
    );
  };
}
