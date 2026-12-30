import { notFound, redirect } from "next/navigation";
import { getCategoryBySlug } from "@/lib/api/client";

export default async function StoreCategoryPage({
  params,
}: PageProps<"/store/[category]">) {
  const { category } = await params;
  const found = await getCategoryBySlug(category);
  if (!found) notFound();
  redirect(`/store?category=${encodeURIComponent(found.id)}`);
}
