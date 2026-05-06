const { v4: uuidv4 } = require("uuid");
const { getCosmosContainer, corsHeaders } = require("../shared/db");

module.exports = async function (context, req) {
  if (req.method === "OPTIONS") {
    context.res = { status: 204, headers: corsHeaders() };
    return;
  }

  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body;

    const id = uuidv4();
    const item = {
      id,
      title: body.title || "Untitled",
      description: body.description || "",
      category: body.category || "General",
      author: body.author || "Anonymous",
      mediaType: body.mediaType || "image",
      blobUrl: body.blobUrl || "",
      fileName: body.fileName || "",
      uploadedAt: new Date().toISOString()
    };

    await getCosmosContainer().items.create(item);

    context.res = {
      status: 201,
      headers: corsHeaders(),
      body: JSON.stringify({ success: true, id, item })
    };

  } catch (err) {
    context.log.error("Upload error:", err);
    context.res = {
      status: 500,
      headers: corsHeaders(),
      body: JSON.stringify({ error: err.message })
    };
  }
};