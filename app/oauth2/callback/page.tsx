"use client";

import { Suspense, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

function OAuth2CallbackHandler() {
	const router = useRouter();
	const searchParams = useSearchParams();

	useEffect(() => {
		const token = searchParams.get("token");
		const error = searchParams.get("error");

		if (token) {
			localStorage.setItem("accessToken", token);
			toast.success("Signed in with Google");
			router.replace("/home");
		} else {
			toast.error(error || "Google sign-in failed");
			router.replace("/login");
		}
	}, [router, searchParams]);

	return (
		<div className="min-h-screen flex flex-col items-center justify-center gap-3 bg-[#090a0d] text-[#ededed]">
			<Loader2 className="h-6 w-6 animate-spin text-[#e9632c]" aria-hidden="true" />
			<p className="text-sm text-zinc-400">Completing Google sign-in...</p>
		</div>
	);
}

export default function OAuth2CallbackPage() {
	return (
		<Suspense
			fallback={
				<div className="min-h-screen flex items-center justify-center bg-[#090a0d] text-zinc-400 text-sm">
					Loading...
				</div>
			}
		>
			<OAuth2CallbackHandler />
		</Suspense>
	);
}
