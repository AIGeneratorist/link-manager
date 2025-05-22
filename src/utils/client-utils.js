export function getViewURL(prefix, searchParams, {page, newSearchParams = {}}) {
	let pathName;
	if (page == 1) {
		pathName = prefix;
	} else {
		pathName = prefix == "/" ? `/page/${page}` : `${prefix}/page/${page}`;
	}

	const parsedSearchParams = new URLSearchParams(searchParams);
	for (const paramName in newSearchParams) {
		parsedSearchParams.set(paramName, newSearchParams[paramName]);
	}

	return `${pathName}?${parsedSearchParams.toString()}`;
}
