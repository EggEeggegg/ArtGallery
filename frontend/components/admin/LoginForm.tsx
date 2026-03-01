"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import { login } from "@/lib/api"
import { setToken } from "@/lib/auth"

const schema = z.object({
  username: z.string().min(1, "Required"),
  password: z.string().min(1, "Required"),
})
type FormData = z.infer<typeof schema>

export function LoginForm() {
  const router = useRouter()
  const [error, setError] = useState("")
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
  })

  const onSubmit = async (data: FormData) => {
    setError("")
    try {
      const res = await login(data.username, data.password)
      setToken(res.token)
      router.push("/admin/artworks")
    } catch {
      setError("Invalid username or password")
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="w-full max-w-sm space-y-4">
      <h1 className="text-white text-lg font-light tracking-widest uppercase mb-8 text-center">
        Admin
      </h1>

      <div>
        <input
          {...register("username")}
          placeholder="Username"
          autoComplete="username"
          className="w-full bg-neutral-900 border border-neutral-700 text-neutral-100 placeholder-neutral-500 px-4 py-3 rounded text-sm focus:outline-none focus:border-neutral-400 transition-colors"
        />
        {errors.username && <p className="text-red-400 text-xs mt-1">{errors.username.message}</p>}
      </div>

      <div>
        <input
          {...register("password")}
          type="password"
          placeholder="Password"
          autoComplete="current-password"
          className="w-full bg-neutral-900 border border-neutral-700 text-neutral-100 placeholder-neutral-500 px-4 py-3 rounded text-sm focus:outline-none focus:border-neutral-400 transition-colors"
        />
        {errors.password && <p className="text-red-400 text-xs mt-1">{errors.password.message}</p>}
      </div>

      {error && <p className="text-red-400 text-xs">{error}</p>}

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full py-3 bg-white text-black text-sm rounded hover:bg-neutral-100 transition-colors disabled:opacity-50"
      >
        {isSubmitting ? "Signing in..." : "Sign in"}
      </button>
    </form>
  )
}
