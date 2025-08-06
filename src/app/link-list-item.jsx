import Link from "next/link";

const priorities = [null, "Low", "Medium", "High"];

export default function LinkListItem({link, folder}) {
	const folderName = folder?.name || link.folder?.name;
	const commentStr = link.comments && link.comments.length > 50 ?
		`${link.comments.slice(0, 50)}...` :
		link.comments;

	const visibleTags = link.tags.slice(0, 3).map(tag => tag.name).join(", ");
	const tagStr = link.tags.length > 3 ?
		`${visibleTags} & ${link.tags.length - 3} more` :
		visibleTags;

	return (
		<li className="link-list-item">
			<div className="link-url">
				<Link href={`/link/${link.linkId}`}>{link.url}</Link>
			</div>
			<ul className="link-props">
				{link.title && <li>Title: {link.title}</li>}
				{folderName && <li>Folder: {folderName}</li>}
				{link.category && <li>Category: {link.category}</li>}
				{link.type && <li>Type: {link.type}</li>}
				{link.foundAt && <li>Found: {new Date(link.foundAt).toLocaleDateString()}</li>}
				{link.readAt && <li>Read: {new Date(link.readAt).toLocaleDateString()}</li>}
				{link.priority && <li>Priority: {priorities[link.priority]}</li>}
				{link.favorited && <li>Favorited</li>}
				{link.comments && <li>Comments: {commentStr}</li>}
				{link.tags.length > 0 && <li>Tags: {tagStr}</li>}
			</ul>
		</li>
	);
}
