import Link from "next/link";

export default function FolderListItem({folder}) {
	return (
		<li className="folder-list-item">
			<div className="folder-name">
				<Link href={`/folder/${folder.slug}`}>{folder.name}</Link>
			</div>
		</li>
	);
}
