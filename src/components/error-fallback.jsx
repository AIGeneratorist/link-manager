"use client";

import {useEffect} from "react";
import {toast} from "react-toastify";

export default function ErrorFallback({message}) {
	// See https://stackoverflow.com/questions/62336340/cannot-update-a-component-while-rendering-a-different-component-warning
	useEffect(() => {
		toast.error(message, {autoClose: false});
	});

	return null;
}
