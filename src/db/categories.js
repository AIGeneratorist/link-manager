"use server";

import {Op} from "sequelize";
import {Categories, Folders, Links, Tags} from "@/db/db.js";
import {convertToSlug, errorToDbResult, mergeOptions, parseQueryParams} from "@/utils/utils.js";

export async function getOrAddCategory(name) {
	if (!name) {
		return {error: "Missing name", status: 400};
	}

	try {
		const categoryWithName = await Categories.findOne({where: {name}});
		if (!categoryWithName) {
			const rawSlug = convertToSlug(name) || "category";
			const categoryWithSlug = await Categories.findOne({where: {slug: rawSlug}});

			const category = await Categories.create({
				name,
				slug: categoryWithSlug ? `${rawSlug}-${Date.now()}` : rawSlug
			});
			return {data: category};
		}

		return {data: categoryWithName};
	} catch (err) {
		return errorToDbResult(err);
	}
}

export async function getOrAddCategories(categories) {
	if (!Array.isArray(categories)) {
		return {error: "Categories must be an array", status: 400};
	}

	const categorySet = new Set(categories);
	categorySet.delete("");

	const parsedInputCategoryNames = [...categorySet];

	try {
		const existingCategories = await Categories.findAll({
			where: {
				name: {[Op.in]: parsedInputCategoryNames}
			}
		});
		const uniqueCategoryNames = parsedInputCategoryNames.filter(categoryName => {
			return !existingCategories.some(ec => ec.name == categoryName);
		});
		const categoryData = uniqueCategoryNames.map(categoryName => {
			return {
				name: categoryName,
				slug: convertToSlug(categoryName) || "category"
			};
		});

		const categoriesWithExistingSlugs = await Categories.findAll({
			where: {
				slug: {[Op.in]: categoryData.map(cd => cd.slug)}
			}
		});
		const existingSlugs = categoriesWithExistingSlugs.map(category => category.slug);

		let slugNum = Date.now();
		for (const cd of categoryData) {
			if (existingSlugs.includes(cd.slug)) {
				cd.slug += "-" + slugNum++;
			}
			existingSlugs.push(cd.slug);
		}

		const newCategories = await Categories.bulkCreate(categoryData);

		return {
			data: [...existingCategories, ...newCategories]
		};
	} catch (err) {
		return errorToDbResult(err);
	}
}

export async function getCategories(options) {
	const parseRes = parseQueryParams(options, Categories);
	if (parseRes.error) {
		return {error: parseRes.error, status: 400};
	}

	try {
		const categories = await Categories.findAll(parseRes.data);
		return {data: categories};
	} catch (err) {
		return errorToDbResult(err);
	}
}

export async function getCategory(slug, options) {
	const parseRes = parseQueryParams(options, Links);
	if (parseRes.error) {
		return {error: parseRes.error, status: 400};
	}

	try {
		const category = await Categories.findOne({where: {slug}});
		if (!category) {
			return {error: "Category not found", status: 404};
		}

		let linkPromise;
		if (parseRes.data.order[0].length > 2) {
			linkPromise = (async () => {
				const linksWithIds = await Links.findAll(
					mergeOptions([
						parseRes.data,
						{
							attributes: ["linkId"],
							where: {categoryId: category.categoryId}
						}
					])
				);

				const unsortedLinks = await Links.findAll({
					where: {
						linkId: {
							[Op.in]: linksWithIds.map(link => link.linkId)
						}
					},
					include: [Folders, Tags]
				});

				return linksWithIds.map(link => {
					return unsortedLinks.find(link2 => link2.linkId == link.linkId);
				});
			})();
		} else {
			linkPromise = Links.findAll(
				mergeOptions([
					parseRes.data,
					{
						where: {categoryId: category.categoryId},
						include: [
							{model: Folders},
							{model: Tags}
						]
					}
				])
			);
		}

		const [results, count] = await Promise.all([
			linkPromise,
			Links.count({
				where: {categoryId: category.categoryId}
			})
		]);

		return {data: {category, results, count}};
	} catch (err) {
		return errorToDbResult(err);
	}
}

export async function deleteCategory(slug) {
	try {
		const deletedCount = await Categories.destroy({where: {slug}});
		if (deletedCount == 0) {
			return {error: "Category not found", status: 404};
		}
		return {error: null};
	} catch (err) {
		return errorToDbResult(err);
	}
}
