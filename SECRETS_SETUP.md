# GitHub Secrets to Add

Go to: GitHub repo → Settings → Secrets and variables → Actions → New repository secret

Add each of these:

| Secret name                        | Value                                                                 |
|------------------------------------|-----------------------------------------------------------------------|
| AZURE_CREDENTIALS                  | Output of: az ad sp create-for-rbac --sdk-auth (see below)           |
| AZURE_RESOURCE_GROUP               | e.g. moodle-web-rg                                                    |
| AZURE_STATIC_WEB_APPS_API_TOKEN    | Copied from Azure Portal when you create the Static Web App           |
| DB_HOST                            | Your Azure MySQL Flexible Server hostname (e.g. moodle.mysql.database.azure.com) |
| DB_NAME                            | moodle_web                                                            |
| DB_USER                            | moodle_user                                                           |
| DB_PASSWORD                        | (your secure password)                                                |
| JWT_SECRET                         | (long random string, e.g. output of: openssl rand -hex 32)           |

---

## How to get AZURE_CREDENTIALS

Run this in Azure CLI (replace YOUR_SUBSCRIPTION_ID):

  az ad sp create-for-rbac \
    --name "moodle-web-github" \
    --role contributor \
    --scopes /subscriptions/YOUR_SUBSCRIPTION_ID \
    --sdk-auth

Paste the entire JSON output as the secret value.

---

## How to get AZURE_STATIC_WEB_APPS_API_TOKEN

1. Go to Azure Portal → Static Web Apps → your app
2. Click "Manage deployment token"
3. Copy the token → paste as the secret value
