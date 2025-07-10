"use client";

import {useState} from "react";
import LinkEditForm from "./link-edit-form.jsx";

export default function LinkEditContainer({link}) {
	const [isOpen, setOpen] = useState(false);
	return (
		<>
			<button onClick={() => setOpen(!isOpen)}>Edit</button>
			{isOpen && (
				<LinkEditForm link={link} />
			)}
		</>
	);
}
