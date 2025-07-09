import Link from "next/link";

export default function TagListItem({tag}) {
	return (
		<li className="tag-list-item">
			<div className="tag-name">
				<Link href={`/tag/${tag.slug}`}>{tag.name}</Link>
			</div>
		</li>
	);
}
