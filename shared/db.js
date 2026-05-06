const { CosmosClient } = require("@azure/cosmos");
const { BlobServiceClient } = require("@azure/storage-blob");

let _cosmosClient;
let _container;

function getCosmosContainer() {
  if (!_container) {
    _cosmosClient = new CosmosClient(process.env.COSMOS_CONNECTION);
    const db = _cosmosClient.database(process.env.COSMOS_DB);
    _container = db.container(process.env.COSMOS_CONTAINER);
  }
  return _container;
}

function getBlobServiceClient() {
  return BlobServiceClient.fromConnectionString(process.env.BLOB_CONNECTION);
}

function corsHeaders() {
  return {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
    "Access-Control-Allow-Headers": "*",
    "Content-Type": "application/json"
  };
}

module.exports = { getCosmosContainer, getBlobServiceClient, corsHeaders };