"use client";

import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { authApi } from "../axios/axios";
import { getErrorMessage } from "../lib/errors";
import AuthShell from "./AuthShell";

const signupSchema = z
	.object({
		name: z.string().min(4, "Username must be at least 4 characters").max(150, "Username is too long"),
		displayName: z.string().min(4, "Display name must be at least 4 characters").max(150, "Display name is too long"),
		email: z.string().min(1, "Email is required").email("Invalid email address"),
		password: z.string().min(6, "Password must be at least 6 characters"),
		confirmPassword: z.string().min(1, "Please confirm your password"),
		acceptTerms: z.boolean().refine((v) => v === true, "You must accept the terms"),
	})
	.refine((data) => data.password === data.confirmPassword, {
		path: ["confirmPassword"],
		message: "Passwords do not match",
	});

type SignUpForm = z.infer<typeof signupSchema>;

export default function SignUpPage() {
	const router = useRouter();
	const [serverError, setServerError] = useState("");
	const [showPassword, setShowPassword] = useState(false);
	const [showConfirmPassword, setShowConfirmPassword] = useState(false);

	const {
		register,
		handleSubmit,
		formState: { errors, isSubmitting },
	} = useForm<SignUpForm>({ resolver: zodResolver(signupSchema) });

	async function onSubmit(values: SignUpForm) {
		try {
			await authApi.register({
				username: values.name,
				displayname: values.displayName,
				email: values.email,
				password: values.password,
			});
			setServerError("");
			toast.success("Account created. Please sign in.");
			router.push("/login");
		} catch (err: unknown) {
			setServerError(getErrorMessage(err, "Could not create account"));
		}
	}

	const inputBase =
		"block w-full h-11 rounded-xl bg-[#1c1c1f] border px-3.5 text-sm text-[#ededed] placeholder:text-zinc-500 transition-[border-color,box-shadow] duration-150 focus:outline-none focus:ring-2 focus:ring-[#e9632c]/40 focus:border-[#e9632c]";

	return (
		<AuthShell
			title="Create an account"
			subtitle="Set up your listener profile to start streaming"
			serverError={serverError}
			footer={
				<p>
					Already have an account?{" "}
					<Link
						href="/login"
						className="font-medium text-[#e9632c] hover:text-[#f07b4b] transition-colors focus-visible:outline-none focus-visible:underline"
					>
						Sign in
					</Link>
				</p>
			}
		>
			<form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
				<div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
					<div>
						<label htmlFor="signup-username" className="block text-sm font-medium text-zinc-300 mb-1.5">
							Username
						</label>
						<input
							id="signup-username"
							{...register("name")}
							aria-invalid={!!errors.name}
							className={`${inputBase} ${errors.name ? "border-rose-500/70" : "border-white/10"}`}
							placeholder="your_username"
							type="text"
							autoComplete="username"
						/>
						{errors.name && (
							<p className="mt-1.5 text-xs text-rose-400" role="alert">
								{errors.name.message}
							</p>
						)}
					</div>

					<div>
						<label htmlFor="signup-displayname" className="block text-sm font-medium text-zinc-300 mb-1.5">
							Display name
						</label>
						<input
							id="signup-displayname"
							{...register("displayName")}
							aria-invalid={!!errors.displayName}
							className={`${inputBase} ${errors.displayName ? "border-rose-500/70" : "border-white/10"}`}
							placeholder="dj_anna"
							type="text"
							autoComplete="name"
						/>
						{errors.displayName && (
							<p className="mt-1.5 text-xs text-rose-400" role="alert">
								{errors.displayName.message}
							</p>
						)}
					</div>
				</div>

				<div>
					<label htmlFor="signup-email" className="block text-sm font-medium text-zinc-300 mb-1.5">
						Email
					</label>
					<input
						id="signup-email"
						{...register("email")}
						aria-invalid={!!errors.email}
						className={`${inputBase} ${errors.email ? "border-rose-500/70" : "border-white/10"}`}
						placeholder="you@example.com"
						type="email"
						autoComplete="email"
					/>
					{errors.email && (
						<p className="mt-1.5 text-xs text-rose-400" role="alert">
							{errors.email.message}
						</p>
					)}
				</div>

				<div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
					<div>
						<label htmlFor="signup-password" className="block text-sm font-medium text-zinc-300 mb-1.5">
							Password
						</label>
						<div className="relative">
							<input
								id="signup-password"
								{...register("password")}
								aria-invalid={!!errors.password}
								className={`${inputBase} pr-10 ${errors.password ? "border-rose-500/70" : "border-white/10"}`}
								placeholder="Min. 6 characters"
								type={showPassword ? "text" : "password"}
								autoComplete="new-password"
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

					<div>
						<label htmlFor="signup-confirm" className="block text-sm font-medium text-zinc-300 mb-1.5">
							Confirm password
						</label>
						<div className="relative">
							<input
								id="signup-confirm"
								{...register("confirmPassword")}
								aria-invalid={!!errors.confirmPassword}
								className={`${inputBase} pr-10 ${errors.confirmPassword ? "border-rose-500/70" : "border-white/10"}`}
								placeholder="Repeat password"
								type={showConfirmPassword ? "text" : "password"}
								autoComplete="new-password"
							/>
							<button
								type="button"
								onClick={() => setShowConfirmPassword((prev) => !prev)}
								aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"}
								className="absolute inset-y-0 right-0 flex items-center px-3 text-zinc-400 hover:text-[#ededed] transition-colors focus-visible:outline-none focus-visible:text-[#e9632c]"
							>
								{showConfirmPassword ? (
									<EyeOff className="h-4 w-4" aria-hidden="true" />
								) : (
									<Eye className="h-4 w-4" aria-hidden="true" />
								)}
							</button>
						</div>
						{errors.confirmPassword && (
							<p className="mt-1.5 text-xs text-rose-400" role="alert">
								{errors.confirmPassword.message}
							</p>
						)}
					</div>
				</div>

				<div>
					<div className="flex items-start pt-1">
						<input
							id="signup-terms"
							type="checkbox"
							{...register("acceptTerms")}
							aria-invalid={!!errors.acceptTerms}
							className="mt-0.5 h-4 w-4 rounded border-white/20 bg-[#1c1c1f] accent-[#e9632c] focus:ring-2 focus:ring-[#e9632c]/40"
						/>
						<label htmlFor="signup-terms" className="ml-2.5 text-sm text-zinc-300 select-none">
							I agree to the{" "}
							<Link href="#" className="text-[#e9632c] hover:text-[#f07b4b] hover:underline">
								terms and conditions
							</Link>
						</label>
					</div>
					{errors.acceptTerms && (
						<p className="mt-1.5 text-xs text-rose-400" role="alert">
							{errors.acceptTerms.message}
						</p>
					)}
				</div>

				<button
					type="submit"
					disabled={isSubmitting}
					className="mt-2 w-full h-11 inline-flex items-center justify-center gap-2 rounded-xl bg-[#e9632c] text-white text-sm font-medium hover:bg-[#d65722] active:scale-[0.99] transition-[background-color,transform,opacity] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e9632c] focus-visible:ring-offset-2 focus-visible:ring-offset-[#141416] disabled:opacity-60 disabled:cursor-not-allowed"
				>
					{isSubmitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
					{isSubmitting ? "Creating account..." : "Create account"}
				</button>
			</form>
		</AuthShell>
	);
}
