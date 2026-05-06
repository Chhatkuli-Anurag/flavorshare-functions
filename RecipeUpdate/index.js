const { getCosmosContainer, corsHeaders } = require("../shared/db");

module.exports = async function (context, req) {
  if (req.method === "OPTIONS") {
    context.res = { status: 204, headers: corsHeaders() };
    return;
  }

  try {
    const id = req.params.id;
    if (!id) {
      context.res = {
        status: 400,
        headers: corsHeaders(),
        body: JSON.stringify({ error: "Recipe ID required" })
      };
      return;
    }

    const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body;
    const { title, description, category, author } = body;

    const container = getCosmosContainer();

    // Fetch existing item first
    const { resources } = await container.items
      .query({
        query: "SELECT * FROM c WHERE c.id = @id",
        parameters: [{ name: "@id", value: id }]
      })
      .fetchAll();

    if (!resources || resources.length === 0) {
      context.res = {
        status: 404,
        headers: corsHeaders(),
        body: JSON.stringify({ error: "Recipe not found" })
      };
      return;
    }

    const existing = resources[0];

    // Merge updates — category is the partition key so it cannot change
    const updated = {
      ...existing,
      title: title ?? existing.title,
      description: description ?? existing.description,
      category: existing.category,
      author: author ?? existing.author,
      updatedAt: new Date().toISOString()
    };

    await container.item(existing.id, existing.category).replace(updated);

    context.res = {
      status: 200,
      headers: corsHeaders(),
      body: JSON.stringify({ success: true, recipe: updated })
    };

  } catch (err) {
    context.log.error("RecipeUpdate error:", err);
    context.res = {
      status: 500,
      headers: corsHeaders(),
      body: JSON.stringify({ error: err.message })
    };
  }
};
