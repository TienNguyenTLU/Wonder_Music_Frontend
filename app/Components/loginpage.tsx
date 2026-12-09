"use client";

import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { authApi, userApi } from "../axios/axios";
import { hasAdminRole } from "../lib/auth";
import { getErrorMessage } from "../lib/errors";
import AuthShell from "./AuthShell";

const loginSchema = z.object({
	username: z.string().min(1, "Username is required"),
	password: z.string().min(6, "Password must be at least 6 characters"),
	remember: z.boolean().optional(),
});

type LoginForm = z.infer<typeof loginSchema>;

export default function LoginPage() {
	const router = useRouter();
	const [serverError, setServerError] = useState("");
	const [showPassword, setShowPassword] = useState(false);

	const {
		register,
		handleSubmit,
		formState: { errors, isSubmitting },
	} = useForm<LoginForm>({ resolver: zodResolver(loginSchema) });

	async function onSubmit(values: LoginForm) {
		try {
			const data = await authApi.login(values.username, values.password);
			const token = data?.accessToken || data?.token;
			if (!token) throw new Error("The server did not return an access token");
			localStorage.setItem("accessToken", token);

			try {
				const profile = await userApi.me();
				if (!Array.isArray(profile.roles)) {
					localStorage.removeItem("accessToken");
					setServerError("The backend did not return account roles. Restart the backend and try again.");
					return;
				}

				setServerError("");
				toast.success("Signed in");
				router.replace(hasAdminRole(profile.roles) ? "/admin" : "/home");
			} catch (error: unknown) {
				localStorage.removeItem("accessToken");
				setServerError(getErrorMessage(error, "Could not verify your account role. Restart the backend and try again."));
			}
		} catch (err: unknown) {
			setServerError(getErrorMessage(err, "Invalid username or password"));
		}
	}

	const inputBase =
		"block w-full h-11 rounded-xl bg-[#1c1c1f] border px-3.5 text-sm text-[#ededed] placeholder:text-zinc-500 transition-[border-color,box-shadow] duration-150 focus:outline-none focus:ring-2 focus:ring-[#e9632c]/40 focus:border-[#e9632c]";

	return (
		<AuthShell
			title="Sign in"
			subtitle="Enter your account credentials to continue listening"
			serverError={serverError}
			footer={
				<p>
					New to Wonder Music?{" "}
					<Link
						href="/signup"
						className="font-medium text-[#e9632c] hover:text-[#f07b4b] transition-colors focus-visible:outline-none focus-visible:underline"
					>
						Create an account
					</Link>
				</p>
			}
		>
			<form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
				<div>
					<label htmlFor="login-username" className="block text-sm font-medium text-zinc-300 mb-1.5">
						Username
					</label>
					<input
						id="login-username"
						{...register("username")}
						aria-invalid={!!errors.username}
						className={`${inputBase} ${errors.username ? "border-rose-500/70" : "border-white/10"}`}
						placeholder="your_username"
						type="text"
						autoComplete="username"
					/>
					{errors.username && (
						<p className="mt-1.5 text-xs text-rose-400" role="alert">
							{errors.username.message}
						</p>
					)}
				</div>

				<div>
					<div className="flex items-center justify-between mb-1.5">
						<label htmlFor="login-password" className="block text-sm font-medium text-zinc-300">
							Password
						</label>
						<Link
							href="#"
							className="text-xs text-zinc-400 hover:text-[#ededed] transition-colors"
						>
							Forgot password?
						</Link>
					</div>
					<div className="relative">
						<input
							id="login-password"
							{...register("password")}
							aria-invalid={!!errors.password}
							className={`${inputBase} pr-10 ${errors.password ? "border-rose-500/70" : "border-white/10"}`}
							placeholder="Enter your password"
							type={showPassword ? "text" : "password"}
							autoComplete="current-password"
						/>
						<button
							type="button"
							onClick={() => setShowPassword((prev) => !prev)}
							aria-label={showPassword ? "Hide password" : "Show password"}
							className="absolute inset-y-0 right-0 flex items-center px-3 text-zinc-400 hover:text-[#ededed] transition-colors focus-visible:outline-none focus-visible:text-[#e9632c]"
						>
							{showPassword ? (
								<EyeOff className="h-4 w-4" aria-hidden="true" />
							) : (
								<Eye className="h-4 w-4" aria-hidden="true" />
							)}
						</button>
					</div>
					{errors.password && (
						<p className="mt-1.5 text-xs text-rose-400" role="alert">
							{errors.password.message}
						</p>
					)}
				</div>

				<div className="flex items-center pt-1">
					<input
						id="login-remember"
						type="checkbox"
						{...register("remember")}
						className="h-4 w-4 rounded border-white/20 bg-[#1c1c1f] accent-[#e9632c] focus:ring-2 focus:ring-[#e9632c]/40"
					/>
					<label htmlFor="login-remember" className="ml-2.5 text-sm text-zinc-300 select-none">
						Keep me signed in
					</label>
				</div>

				<button
					type="submit"
					disabled={isSubmitting}
					className="mt-2 w-full h-11 inline-flex items-center justify-center gap-2 rounded-xl bg-[#e9632c] text-white text-sm font-medium hover:bg-[#d65722] active:scale-[0.99] transition-[background-color,transform,opacity] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e9632c] focus-visible:ring-offset-2 focus-visible:ring-offset-[#141416] disabled:opacity-60 disabled:cursor-not-allowed"
				>
					{isSubmitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
					{isSubmitting ? "Signing in..." : "Sign in"}
				</button>
			</form>
		</AuthShell>
	);
}
