export default function TagListItem({tag}) {
	return (
		<li className="tag-list-item">
			<div className="tag-name">{tag.name}</div>
		</li>
	);
}
