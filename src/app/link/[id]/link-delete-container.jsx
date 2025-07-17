"use client";

import {useRouter} from "next/navigation";
import {useState} from "react";
import {deleteLink} from "@/db/links.js";

export default function LinkDeleteContainer({linkId}) {
	const [isOpen, setOpen] = useState(false);
	const router = useRouter();

	async function handleDelete() {
		const dbRes = await deleteLink(linkId);
		if (dbRes.error) {
			throw new Error("Failed to delete link");
		}

		router.back();
	}

	return (
		<>
			<button disabled={isOpen} onClick={() => setOpen(true)}>Delete</button>
			{isOpen && (
				<>
					<p>Are you sure you want to delete this link?</p>
					<button onClick={handleDelete}>Yes</button>
					<button onClick={() => setOpen(false)}>No</button>
				</>
			)}
		</>
	);
}
