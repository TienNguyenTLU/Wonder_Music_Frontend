"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Disc3 } from "lucide-react";

interface AuthShellProps {
	title: string;
	subtitle: string;
	serverError?: string;
	googleLabel?: string;
	children: React.ReactNode;
	footer: React.ReactNode;
}

export default function AuthShell({
	title,
	subtitle,
	serverError,
	googleLabel = "Continue with Google",
	children,
	footer,
}: AuthShellProps) {
	const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

	const handleGoogleAuth = () => {
		window.location.href = `${apiBaseUrl}/oauth2/authorization/google`;
	};
	return (
		<div className="relative min-h-screen flex items-center justify-center bg-[#0c0c0c] px-4 py-8 sm:px-6">
			{/* Subtle dark studio backdrop using existing wallpaper */}
			<div
				aria-hidden="true"
				style={{ backgroundImage: "url('/Wallpaper.jpg')" }}
				className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-20"
			/>
			<div
				aria-hidden="true"
				className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0c0c0c]/70 via-[#0c0c0c]/85 to-[#0c0c0c]"
			/>

			<div className="relative z-10 w-full max-w-4xl grid grid-cols-1 md:grid-cols-12 rounded-2xl border border-white/10 bg-[#141416] shadow-2xl overflow-hidden">
				{/* Editorial visual panel */}
				<div className="relative hidden md:flex md:col-span-5 flex-col justify-between p-8 bg-[#101012] border-r border-white/10">
					<Image
						src="/banner.jpg"
						alt="Wonder Music studio atmosphere"
						fill
						className="object-cover object-top opacity-65"
						priority
					/>
					<div
						aria-hidden="true"
						className="absolute inset-0 bg-gradient-to-t from-[#0c0c0c] via-[#0c0c0c]/45 to-[#0c0c0c]/60"
					/>

					<div className="relative z-10 flex items-center gap-2.5">
						<span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#e9632c]/15 border border-[#e9632c]/30 text-[#e9632c]">
							<Disc3 className="h-4 w-4" aria-hidden="true" />
						</span>
						<span className="text-sm font-medium tracking-tight text-[#ededed]">
							Wonder Music
						</span>
					</div>

					<div className="relative z-10 space-y-2">
						<p className="text-xs font-mono uppercase tracking-wider text-zinc-400">
							Listening Room
						</p>
						<p className="text-base font-medium leading-snug text-[#ededed]">
							Curated albums, lossless streams, and your personal playlists in one quiet space.
						</p>
					</div>
				</div>

				{/* Form panel */}
				<div className="md:col-span-7 p-6 sm:p-10 flex flex-col justify-center">
					<div className="mb-6 flex items-center justify-between">
						<Link
							href="/"
							className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-400 hover:text-[#ededed] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e9632c] rounded"
						>
							<ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
							Back to home
						</Link>

						<div className="flex md:hidden items-center gap-2">
							<span className="h-2 w-2 rounded-full bg-[#e9632c]" aria-hidden="true" />
							<span className="text-xs font-medium text-[#ededed]">Wonder Music</span>
						</div>
					</div>

					<div className="space-y-1.5">
						<h1 className="text-2xl font-semibold tracking-tight text-[#ededed]">
							{title}
						</h1>
						<p className="text-sm text-zinc-400">{subtitle}</p>
					</div>

					{serverError && (
						<div
							role="alert"
							className="mt-5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-sm text-rose-300"
						>
							{serverError}
						</div>
					)}

					<div className="mt-6">
						<button
							type="button"
							onClick={handleGoogleAuth}
							className="w-full h-11 inline-flex items-center justify-center gap-2.5 rounded-xl border border-white/10 bg-[#1c1c1f] text-sm font-medium text-[#ededed] hover:bg-[#242428] hover:border-white/20 active:scale-[0.99] transition-[background-color,border-color,transform] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e9632c]/40"
						>
							<svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
								<path
									fill="#4285F4"
									d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
								/>
								<path
									fill="#34A853"
									d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
								/>
								<path
									fill="#FBBC05"
									d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
								/>
								<path
									fill="#EA4335"
									d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
								/>
							</svg>
							{googleLabel}
						</button>

						<div className="my-5 flex items-center gap-3">
							<div className="h-px flex-1 bg-white/10" />
							<span className="text-xs text-zinc-500">or</span>
							<div className="h-px flex-1 bg-white/10" />
						</div>

						{children}
					</div>

					<div className="mt-6 pt-5 border-t border-white/10 text-center text-sm text-zinc-400">
						{footer}
					</div>
				</div>
			</div>
		</div>
	);
}
