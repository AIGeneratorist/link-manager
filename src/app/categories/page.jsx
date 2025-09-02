import Link from "next/link";
import ErrorFallback from "@/components/error-fallback.jsx";
import ViewOptions from "@/components/view-options.jsx";
import {getCategories} from "@/db/categories.js";
import CategoryListItem from "./category-list-item.jsx";

const sorts = [
	{name: "Name (A-Z)", value: "nameAsc"},
	{name: "Name (Z-A)", value: "nameDesc"},
	{name: "Newest", value: "categoryIdDesc"},
	{name: "Oldest", value: "categoryIdAsc"},
	{name: "Slug (A-Z)", value: "slugAsc"},
	{name: "Slug (Z-A)", value: "slugDesc"}
];

export default async function Categories({searchParams}) {
	const {sort = "nameAsc"} = await searchParams;

	const dbRes = await getCategories({sort, limit: null});
	let dbOutput;
	if (dbRes.error) {
		dbOutput = <ErrorFallback message={`Failed to fetch categories: ${dbRes.error}`} />;
	} else {
		const categories = dbRes.data;
		dbOutput = (
			<ul className="category-list">
				{categories.map(category => (
					<CategoryListItem category={category} key={category.categoryId} />
				))}
			</ul>
		);
	}

	return (
		<>
			<div><Link href="/">&larr; Back</Link></div>

			<h1>Categories</h1>
			{dbOutput}

			<h2>View Options</h2>
			<ViewOptions sorts={sorts} sort={sort} limit={null} prefix="/categories" />
		</>
	);
}
