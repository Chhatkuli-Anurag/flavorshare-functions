const { getCosmosContainer, corsHeaders } = require("../shared/db");

module.exports = async function (context, req) {
  if (req.method === "OPTIONS") {
    context.res = { status: 204, headers: corsHeaders() };
    return;
  }

  try {
    const container = getCosmosContainer();

    // Support optional category filter: GET /api/recipes?category=Desserts
    const category = req.query.category;
    let querySpec;

    if (category) {
      querySpec = {
        query: "SELECT * FROM c WHERE c.category = @category ORDER BY c.uploadedAt DESC",
        parameters: [{ name: "@category", value: category }]
      };
    } else {
      querySpec = {
        query: "SELECT * FROM c ORDER BY c.uploadedAt DESC"
      };
    }

    const { resources: items } = await container.items.query(querySpec).fetchAll();

    context.res = {
      status: 200,
      headers: corsHeaders(),
      body: JSON.stringify({ count: items.length, recipes: items })
    };

  } catch (err) {
    context.log.error("RecipeList error:", err);
    context.res = {
      status: 500,
      headers: corsHeaders(),
      body: JSON.stringify({ error: err.message })
    };
  }
};
