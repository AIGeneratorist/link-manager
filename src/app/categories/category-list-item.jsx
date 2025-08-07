export default function CategoryListItem({category}) {
	return (
		<li className="category-list-item">
			<div className="category-name">{category.name}</div>
		</li>
	);
}
