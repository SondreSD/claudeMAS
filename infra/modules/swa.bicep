param name string
param location string
param aadClientId string
@description('Versionless Key Vault secret URI for the AAD client secret.')
param aadClientSecretUri string
param linkedFunctionAppId string

resource swa 'Microsoft.Web/staticSites@2023-12-01' = {
  name: name
  location: location
  sku: {
    name: 'Standard'
    tier: 'Standard'
  }
  properties: {
    // No build provider — the GitHub Actions workflow uploads pre-built dist/.
    provider: 'None'
  }
}

resource swaSettings 'Microsoft.Web/staticSites/config@2023-12-01' = {
  parent: swa
  name: 'appsettings'
  properties: {
    AAD_CLIENT_ID: aadClientId
    AAD_CLIENT_SECRET: '@Microsoft.KeyVault(SecretUri=${aadClientSecretUri})'
    // AAD_TENANT_ID is templated into staticwebapp.config.json's openIdIssuer
    // before deploy by the workflow. Alternatively, set it here and reference
    // via `tenantIdSettingName` once available in the API.
  }
}

resource backendLink 'Microsoft.Web/staticSites/linkedBackends@2023-12-01' = {
  parent: swa
  name: 'api'
  properties: {
    backendResourceId: linkedFunctionAppId
    region: location
  }
}

output id string = swa.id
output name string = swa.name
output defaultHostname string = swa.properties.defaultHostname
