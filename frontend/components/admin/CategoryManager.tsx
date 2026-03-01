"use client"

import { useEffect, useState } from "react"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import { getCategories, createCategory, updateCategory, deleteCategory } from "@/lib/api"
import type { Category } from "@/lib/types"

const schema = z.object({
  name: z.string().min(1, "Required").max(100),
  slug: z.string().min(1, "Required").max(100).regex(/^[a-z0-9-]+$/, "Lowercase letters, numbers and hyphens only"),
  description: z.string().optional(),
})
type FormData = z.infer<typeof schema>

export function CategoryManager() {
  const [categories, setCategories] = useState<Category[]>([])
  const [editing, setEditing] = useState<Category | null>(null)
  const [error, setError] = useState("")

  const { register, handleSubmit, reset, setValue, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
  })

  const fetchCategories = () =>
    getCategories().then(setCategories).catch(() => {})

  useEffect(() => { fetchCategories() }, [])

  const startEdit = (c: Category) => {
    setEditing(c)
    setValue("name", c.name)
    setValue("slug", c.slug)
    setValue("description", c.description)
  }

  const cancelEdit = () => {
    setEditing(null)
    reset()
  }

  const onSubmit = async (data: FormData) => {
    setError("")
    try {
      if (editing) {
        await updateCategory(editing.id, data)
      } else {
        await createCategory(data)
      }
      reset()
      setEditing(null)
      fetchCategories()
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed")
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm("Delete category?")) return
    await deleteCategory(id)
    setCategories((prev) => prev.filter((c) => c.id !== id))
  }

  const inputClass = "w-full bg-neutral-900 border border-neutral-700 text-neutral-100 placeholder-neutral-500 px-3 py-2 rounded text-sm focus:outline-none focus:border-neutral-400 transition-colors"

  return (
    <div className="space-y-6">
      {/* Form */}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-3 p-4 bg-neutral-900 rounded-lg">
        <h2 className="text-sm font-medium text-neutral-300">
          {editing ? "Edit category" : "New category"}
        </h2>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <input {...register("name")} placeholder="Name" className={inputClass} />
            {errors.name && <p className="text-red-400 text-xs mt-1">{errors.name.message}</p>}
          </div>
          <div>
            <input {...register("slug")} placeholder="slug-here" className={inputClass} />
            {errors.slug && <p className="text-red-400 text-xs mt-1">{errors.slug.message}</p>}
          </div>
        </div>

        <input {...register("description")} placeholder="Description (optional)" className={inputClass} />

        {error && <p className="text-red-400 text-xs">{error}</p>}

        <div className="flex gap-2">
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-4 py-2 bg-white text-black text-sm rounded hover:bg-neutral-100 transition-colors disabled:opacity-50"
          >
            {isSubmitting ? "Saving..." : editing ? "Save" : "Add"}
          </button>
          {editing && (
            <button type="button" onClick={cancelEdit} className="px-4 py-2 text-neutral-400 text-sm hover:text-white transition-colors">
              Cancel
            </button>
          )}
        </div>
      </form>

      {/* List */}
      <div className="space-y-1">
        {categories.map((c) => (
          <div key={c.id} className="flex items-center gap-3 p-3 bg-neutral-900 rounded hover:bg-neutral-800/80 transition-colors">
            <div className="flex-1">
              <p className="text-neutral-100 text-sm">{c.name}</p>
              <p className="text-neutral-500 text-xs">{c.slug}</p>
            </div>
            <button onClick={() => startEdit(c)} className="text-xs text-neutral-400 hover:text-white transition-colors px-2 py-1 rounded hover:bg-white/10">
              Edit
            </button>
            <button onClick={() => handleDelete(c.id)} className="text-xs text-neutral-600 hover:text-red-400 transition-colors px-2 py-1 rounded hover:bg-red-950/30">
              Delete
            </button>
          </div>
        ))}
        {categories.length === 0 && (
          <p className="text-neutral-600 text-sm">No categories yet.</p>
        )}
      </div>
    </div>
  )
}
