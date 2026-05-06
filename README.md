# FlavorShare Function App

## API Endpoints (all on flavorshare-recipes-ac)

| Method | Route | Description |
|--------|-------|-------------|
| POST | /api/recipes | Upload recipe + media file |
| GET | /api/recipes | List all recipes |
| GET | /api/recipes/{id} | Get single recipe |
| PUT | /api/recipes/{id} | Update recipe metadata |
| DELETE | /api/recipes/{id} | Delete recipe + blob |

## Deploy to Azure via VS Code

1. Open this folder in VS Code
2. Install extension: **Azure Functions** (Microsoft)
3. npm install
4. Sign in to Azure in VS Code (click Azure icon in sidebar)
5. Right-click `flavorshare-recipes-ac` → **Deploy to Function App**
6. After deploy: go to Azure Portal → flavorshare-recipes-ac → Configuration → add these app settings:
   - COSMOS_CONNECTION
   - COSMOS_DB = FlavorShareDB
   - COSMOS_CONTAINER = Recipes
   - BLOB_CONNECTION
   - BLOB_ACCOUNT_URL = https://flavorsharemedia.blob.core.windows.net

## Test Upload (use Postman or browser)

POST https://flavorshare-recipes-ac.azurewebsites.net/api/recipes
Form-data:
  - title: "Pasta Carbonara"
  - description: "Classic Italian pasta"
  - category: "Italian"
  - author: "Anurag"
  - mediaType: "image"
  - media: [attach file]

GET https://flavorshare-recipes-ac.azurewebsites.net/api/recipes
