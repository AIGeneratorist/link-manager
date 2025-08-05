export default function FolderListItem({folder}) {
	return (
		<li className="folder-list-item">
			<div className="folder-name">{folder.name}</div>
		</li>
	);
}
