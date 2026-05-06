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

    const container = getCosmosContainer();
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

    context.res = {
      status: 200,
      headers: corsHeaders(),
      body: JSON.stringify(resources[0])
    };

  } catch (err) {
    context.log.error("RecipeGet error:", err);
    context.res = {
      status: 500,
      headers: corsHeaders(),
      body: JSON.stringify({ error: err.message })
    };
  }
};
