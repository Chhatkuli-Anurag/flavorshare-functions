const { getCosmosContainer, getBlobServiceClient, corsHeaders } = require("../shared/db");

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

    // Fetch item to get blob info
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

    const item = resources[0];

    // Delete blob from storage
    try {
      const blobClient = getBlobServiceClient();
      const containerClient = blobClient.getContainerClient(item.containerName);
      const blockBlobClient = containerClient.getBlockBlobClient(item.blobName);
      await blockBlobClient.deleteIfExists();
    } catch (blobErr) {
      context.log.warn("Blob delete failed (continuing):", blobErr.message);
    }

    // Delete from Cosmos — second arg must be the partition key value (/category)
    await container.item(id, item.category).delete();

    context.res = {
      status: 200,
      headers: corsHeaders(),
      body: JSON.stringify({ success: true, deleted: id })
    };

  } catch (err) {
    context.log.error("RecipeDelete error:", err);
    context.res = {
      status: 500,
      headers: corsHeaders(),
      body: JSON.stringify({ error: err.message })
    };
  }
};
