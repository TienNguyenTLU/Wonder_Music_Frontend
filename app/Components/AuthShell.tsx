"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Disc3 } from "lucide-react";

interface AuthShellProps {
	title: string;
	subtitle: string;
	serverError?: string;
	children: React.ReactNode;
	footer: React.ReactNode;
}

export default function AuthShell({
	title,
	subtitle,
	serverError,
	children,
	footer,
}: AuthShellProps) {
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

					<div className="mt-6">{children}</div>

					<div className="mt-6 pt-5 border-t border-white/10 text-center text-sm text-zinc-400">
						{footer}
					</div>
				</div>
			</div>
		</div>
	);
}
