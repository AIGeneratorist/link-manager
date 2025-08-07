import Link from "next/link";

export default function CategoryListItem({category}) {
	return (
		<li className="category-list-item">
			<div className="category-name">
				<Link href={`/category/${category.slug}`}>{category.name}</Link>
			</div>
		</li>
	);
}
