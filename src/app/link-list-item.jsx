import Link from "next/link";

const priorities = [null, "Low", "Medium", "High"];

export default function LinkListItem({link}) {
	const commentStr = link.comments && link.comments.length > 50 ?
		`${link.comments.slice(0, 50)}...` :
		link.comments;

	return (
		<li className="link-list-item">
			<div className="link-url">
				<Link href={`/link/${link.linkId}`}>{link.url}</Link>
			</div>
			<ul className="link-props">
				{link.title && <li>Title: {link.title}</li>}
				{link.folder && <li>Folder: {link.folder}</li>}
				{link.category && <li>Category: {link.category}</li>}
				{link.type && <li>Type: {link.type}</li>}
				{link.readAt && <li>Read</li>}
				{link.priority && <li>Priority: {priorities[link.priority]}</li>}
				{link.favorited && <li>Favorited</li>}
				{link.comments && <li>Comments: {commentStr}</li>}
			</ul>
		</li>
	);
}
