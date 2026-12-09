import { notFound, redirect } from "next/navigation";
import { getCategories, getCategoryBySlug } from "@/lib/data/catalog";

export async function generateStaticParams() {
  const categories = await getCategories();
  return categories.map((category) => ({ category: category.slug }));
}

export default async function StoreCategoryPage({
  params,
}: PageProps<"/store/[category]">) {
  const { category } = await params;
  const found = await getCategoryBySlug(category);
  if (!found) notFound();
  redirect(`/store?category=${encodeURIComponent(found.id)}`);
}
