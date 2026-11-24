import pg from "pg";
import Sequelize from "sequelize";
import config from "../../config.json" with {type: "json"};

export const sequelize = new Sequelize.Sequelize({
	dialect: "postgres",
	dialectModule: pg,
	host: config.postgresHost || "localhost",
	port: config.postgresPort || 5432,
	database: config.postgresDatabase,
	username: config.postgresUsername,
	password: config.postgresPassword
});

export const Links = sequelize.define("links", {
	linkId: {
		type: Sequelize.INTEGER,
		primaryKey: true,
		autoIncrement: true,
		field: "link_id"
	},
	url: {
		type: Sequelize.TEXT,
		allowNull: false,
		unique: true,
		validate: {isUrl: true}
	},
	title: {
		type: Sequelize.STRING
	},
	folderId: {
		type: Sequelize.INTEGER,
		field: "folder_id"
	},
	categoryId: {
		type: Sequelize.INTEGER,
		field: "category_id"
	},
	type: {
		type: Sequelize.STRING
	},
	foundAt: {
		type: Sequelize.DATE,
		field: "found_at"
	},
	readAt: {
		type: Sequelize.DATE,
		field: "read_at"
	},
	priority: {
		type: Sequelize.INTEGER,
		validate: {isIn: [[1, 2, 3, 4, 5]]}
	},
	favorited: {
		type: Sequelize.BOOLEAN
	},
	comments: {
		type: Sequelize.STRING
	},
	parentLinkId: {
		type: Sequelize.INTEGER,
		field: "parent_link_id"
	}
});

export const Folders = sequelize.define("folders", {
	folderId: {
		type: Sequelize.INTEGER,
		primaryKey: true,
		autoIncrement: true,
		field: "folder_id"
	},
	// Names are case-sensitive
	name: {
		type: Sequelize.STRING,
		allowNull: false,
		unique: true
	},
	slug: {
		type: Sequelize.STRING,
		allowNull: false,
		unique: true,
		validate: {is: /^[0-9a-z]+(?:-[0-9a-z]+)*$/}
	}
});

export const Categories = sequelize.define("categories", {
	categoryId: {
		type: Sequelize.INTEGER,
		primaryKey: true,
		autoIncrement: true,
		field: "category_id"
	},
	// Names are case-sensitive
	name: {
		type: Sequelize.STRING,
		allowNull: false,
		unique: true
	},
	slug: {
		type: Sequelize.STRING,
		allowNull: false,
		unique: true,
		validate: {is: /^[0-9a-z]+(?:-[0-9a-z]+)*$/}
	}
});

export const Tags = sequelize.define("tags", {
	tagId: {
		type: Sequelize.INTEGER,
		primaryKey: true,
		autoIncrement: true,
		field: "tag_id"
	},
	// Names are case-sensitive
	name: {
		type: Sequelize.STRING,
		allowNull: false,
		unique: true
	},
	slug: {
		type: Sequelize.STRING,
		allowNull: false,
		unique: true,
		validate: {is: /^[0-9a-z]+(?:-[0-9a-z]+)*$/}
	}
});

export const LinksTags = sequelize.define("links_tags", {
	linkId: {
		type: Sequelize.INTEGER,
		primaryKey: true,
		field: "link_id"
	},
	tagId: {
		type: Sequelize.INTEGER,
		primaryKey: true,
		field: "tag_id"
	}
});

Links.hasMany(Links, {foreignKey: "parentLinkId", as: "childLinks"});
Links.belongsTo(Links, {foreignKey: "parentLinkId", as: "parentLink"});

Links.belongsToMany(Tags, {through: LinksTags, foreignKey: "linkId"});
Tags.belongsToMany(Links, {through: LinksTags, foreignKey: "tagId"});

Folders.hasMany(Links, {foreignKey: "folderId"});
Links.belongsTo(Folders, {foreignKey: "folderId"});

Categories.hasMany(Links, {foreignKey: "categoryId"});
Links.belongsTo(Categories, {foreignKey: "categoryId"});

Links.specialSorts = [
	{
		name: "folder",
		getOptions(direction) {
			return {
				include: [
					{model: Folders}
				],
				order: [
					[Folders, "name", direction]
				]
			};
		}
	},
	{
		name: "category",
		getOptions(direction) {
			return {
				include: [
					{model: Categories}
				],
				order: [
					[Categories, "name", direction]
				]
			};
		}
	}
];
Links.specialSearchOperators = [
	{
		name: "folder",
		getOptions(keywords) {
			return {
				include: [{
					model: Folders,
					where: {name: keywords}
				}]
			};
		}
	},
	{
		name: "category",
		getOptions(keywords) {
			return {
				include: [{
					model: Categories,
					where: {name: keywords}
				}]
			};
		}
	},
	{
		name: "tag",
		getOptions(keywords) {
			return {
				where: Sequelize.literal(
					Sequelize.Utils.formatNamedParameters(
						`EXISTS (
							SELECT 1 FROM links_tags
							WHERE links_tags.link_id = links.link_id AND links_tags.tag_id = (
								SELECT tag_id FROM tags WHERE name = :keywords
							)
						)`,
						{keywords},
						"postgres"
					)
				)
			};
		}
	}
];

Tags.specialSorts = [
	{
		name: "linkCount",
		allowNull: false,
		getOptions() {
			return {
				include: [{
					model: Links,
					attributes: [],
					through: {attributes: []}
				}],
				group: "tags.tag_id",
				order: [
					[Sequelize.fn("COUNT", Sequelize.col("links.link_id")), "DESC"],
					[Sequelize.col("tags.tag_id"), "ASC"]
				],
				subQuery: false
			};
		}
	},
	{
		name: "recentlyUsed",
		getOptions() {
			return {
				include: [{
					model: Links,
					attributes: [],
					through: {attributes: []}
				}],
				group: "tags.tag_id",
				order: [
					[Sequelize.fn("MAX", Sequelize.col("links->links_tags.createdAt")), "DESC"],
					[Sequelize.col("tags.tag_id"), "ASC"]
				],
				subQuery: false
			};
		}
	}
];
