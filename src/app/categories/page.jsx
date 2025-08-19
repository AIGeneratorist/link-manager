import Link from "next/link";
import ErrorFallback from "@/components/error-fallback.jsx";
import {getCategories} from "@/db/categories.js";
import CategoryListItem from "./category-list-item.jsx";

export default async function Categories() {
	const dbRes = await getCategories();
	if (dbRes.error) {
		return (
			<>
				<div><Link href="/">&larr; Back</Link></div>
				<h1>Categories</h1>
				<ErrorFallback message={`Failed to fetch categories: ${dbRes.error}`} />
			</>
		);
	}

	const categories = dbRes.data;

	return (
		<>
			<div><Link href="/">&larr; Back</Link></div>

			<h1>Categories</h1>
			<ul className="category-list">
				{categories.map(category => (
					<CategoryListItem category={category} key={category.categoryId} />
				))}
			</ul>
		</>
	);
}
