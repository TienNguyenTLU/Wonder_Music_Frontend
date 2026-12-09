"use client";
import { useEffect, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";

type Props = {
  children: React.ReactNode;
  redirectTo?: string;
};

// Read the token without setting state inside an effect. `useSyncExternalStore`
// gives us a stable server snapshot (null) and a live client snapshot, which
// avoids both hydration mismatches and cascading renders.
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

export default function Protector({ children, redirectTo = "/login" }: Props) {
  const router = useRouter();
  const token = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  useEffect(() => {
    if (token !== undefined && !token) router.replace(redirectTo);
  }, [token, router, redirectTo]);

  if (token === undefined || !token) {
    return (
      <div className="flex items-center justify-center h-screen">
        <p>Checking authentication...</p>
      </div>
    );
  }
  return <>{children}</>;
}

export function withProtector<P extends object>(
  Component: React.ComponentType<P>,
  redirectTo = "/login"
) {
  function Wrapped(props: P) {
    return (
      <Protector redirectTo={redirectTo}>
        <Component {...props} />
      </Protector>
    );
  }
  Wrapped.displayName = `withProtector(${Component.displayName || Component.name || "Component"})`;
  return Wrapped;
}
