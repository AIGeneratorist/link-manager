"use client";

import {useState} from "react";
import {toast} from "react-toastify";
import {updateLink} from "@/db/links.js";
import {getDateInputValue} from "@/utils/client-utils.js";

const Priority = {
	NONE: "",
	VERY_LOW: 1,
	LOW: 2,
	MEDIUM: 3,
	HIGH: 4,
	VERY_HIGH: 5
};

export default function LinkEditForm({link}) {
	const [inputData, setInputData] = useState({
		url: link.url,
		title: link.title || "",
		folder: link.folder?.name || "",
		category: link.category?.name || "",
		type: link.type || "",
		foundAt: link.foundAt || "",
		readAt: link.readAt || "",
		priority: link.priority || Priority.NONE,
		favorited: link.favorited || false,
		comments: link.comments || "",
		parentLinkId: link.parentLinkId || ""
	});
	const [tags, setTags] = useState(
		link.tags.map((tag, i) => {
			return {id: i, name: tag.name};
		})
	);
	const [tagInput, setTagInput] = useState("");
	const [nextTagId, setNextTagId] = useState(link.tags.length);

	async function handleTagAdd() {
		if (tagInput.length == 0) {
			toast.error("Tag name cannot be empty");
			return;
		}

		setTags([...tags, {id: nextTagId, name: tagInput}]);
		setTagInput("");
		setNextTagId(nextTagId + 1);
	}

	async function handleTagRemove(tagId) {
		setTags(tags.filter(tag => tag.id != tagId));
	}

	async function handleSubmit(ev) {
		ev.preventDefault();

		if (!inputData.url) {
			toast.error("URL cannot be empty");
			return;
		}

		const dbRes = await updateLink(link.linkId, {
			...inputData,
			title: inputData.title || null,
			folder: inputData.folder || null,
			category: inputData.category || null,
			type: inputData.type || null,
			foundAt: inputData.foundAt || null,
			readAt: inputData.readAt || null,
			priority: inputData.priority || null,
			comments: inputData.comments || null,
			parentLinkId: inputData.parentLinkId ? parseInt(inputData.parentLinkId) : null,
			tags: tags.map(tag => tag.name)
		});

		if (dbRes.error) {
			toast.error(`Failed to edit link: ${dbRes.error}`);
		} else {
			toast.success("Link edited successfully");
		}
	}

	const tagElems = tags.map(tag => {
		return (
			<span className="link-edit-form-tag" key={tag.id}>
				{tag.name}
				{" "}
				<button onClick={() => handleTagRemove(tag.id)}>&times;</button>
			</span>
		);
	});

	return (
		<form id="link-edit-form" onSubmit={handleSubmit}>
			<label htmlFor="input-url">URL:</label>{" "}
			<input
				type="text"
				name="url"
				value={inputData.url}
				autoComplete="off"
				id="input-url"
				onChange={ev => setInputData({...inputData, url: ev.target.value})}
			/><br />

			<label htmlFor="input-title">Title:</label>{" "}
			<input
				type="text"
				name="title"
				value={inputData.title}
				autoComplete="off"
				id="input-title"
				onChange={ev => setInputData({...inputData, title: ev.target.value})}
			/><br />

			<label htmlFor="input-folder">Folder:</label>{" "}
			<input
				type="text"
				name="folder"
				value={inputData.folder}
				id="input-folder"
				onChange={ev => setInputData({...inputData, folder: ev.target.value})}
			/><br />

			<label htmlFor="input-category">Category:</label>{" "}
			<input
				type="text"
				name="category"
				value={inputData.category}
				id="input-category"
				onChange={ev => setInputData({...inputData, category: ev.target.value})}
			/><br />

			<label htmlFor="input-type">Type:</label>{" "}
			<input
				type="text"
				name="type"
				value={inputData.type}
				id="input-type"
				onChange={ev => setInputData({...inputData, type: ev.target.value})}
			/><br />

			<label htmlFor="input-found-at">Found Date:</label>{" "}
			<input
				type="datetime-local"
				name="foundAt"
				value={inputData.foundAt && getDateInputValue(inputData.foundAt)}
				step="1"
				id="input-found-at"
				onChange={ev => setInputData({...inputData, foundAt: ev.target.value})}
			/>
			<button
				type="button"
				onClick={() => setInputData({...inputData, foundAt: new Date().toISOString()})}
			>
				Now
			</button>
			<br />

			<label htmlFor="input-read-at">Read Date:</label>{" "}
			<input
				type="datetime-local"
				name="readAt"
				value={inputData.readAt && getDateInputValue(inputData.readAt)}
				step="1"
				id="input-read-at"
				onChange={ev => setInputData({...inputData, readAt: ev.target.value})}
			/>
			<button
				type="button"
				onClick={() => setInputData({...inputData, readAt: new Date().toISOString()})}
			>
				Now
			</button>
			<br />

			<label htmlFor="sel-priority">Priority:</label>{" "}
			<select
				name="priority"
				value={inputData.priority}
				id="sel-priority"
				onChange={ev => setInputData({...inputData, priority: ev.target.value})}
			>
				<option value={Priority.NONE}>None</option>
				<option value={Priority.VERY_LOW}>Very Low</option>
				<option value={Priority.LOW}>Low</option>
				<option value={Priority.MEDIUM}>Medium</option>
				<option value={Priority.HIGH}>High</option>
				<option value={Priority.VERY_HIGH}>Very High</option>
			</select><br />

			<label htmlFor="chk-favorited">Favorite:</label>{" "}
			<input
				type="checkbox"
				name="favorited"
				checked={inputData.favorited}
				id="chk-favorited"
				onChange={ev => setInputData({...inputData, favorited: ev.target.checked})}
			/><br />

			<label htmlFor="ta-comments">Comments:</label>{" "}
			<textarea
				name="comments"
				value={inputData.comments}
				id="ta-comments"
				onChange={ev => setInputData({...inputData, comments: ev.target.value})}
			></textarea><br />

			<label htmlFor="input-parent-link-id">Parent Link ID:</label>{" "}
			<input
				type="number"
				name="parentLinkId"
				value={inputData.parentLinkId}
				id="input-parent-link-id"
				onChange={ev => setInputData({...inputData, parentLinkId: ev.target.value})}
			/><br />

			Tags:
			<div>{tagElems}</div>
			<input
				type="text"
				name="tag"
				value={tagInput}
				onChange={ev => setTagInput(ev.target.value)}
			/>
			<button type="button" onClick={handleTagAdd}>Add Tag</button><br />

			<button type="submit">Save</button>
		</form>
	);
}
