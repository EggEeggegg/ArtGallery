import { CategoryManager } from "@/components/admin/CategoryManager"

export default function CategoriesPage() {
  return (
    <div className="max-w-2xl">
      <h1 className="text-xl font-medium text-neutral-100 mb-6">Categories</h1>
      <CategoryManager />
    </div>
  )
}
