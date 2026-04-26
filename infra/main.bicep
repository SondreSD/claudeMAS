targetScope = 'resourceGroup'

@description('Short name used to derive resource names. 3-12 chars, lowercase letters and digits.')
@minLength(3)
@maxLength(12)
param appName string

@description('Deployment environment label, used in resource names.')
@allowed([ 'dev', 'test', 'prod' ])
param env string

@description('Azure region for all resources.')
param location string = resourceGroup().location

@description('AAD application (client) ID provided by Group IT for SWA Easy Auth.')
param aadClientId string

@description('Key Vault secret URI (versionless) holding the AAD client secret.')
param aadClientSecretUri string

@description('Object IDs (AAD users/groups) to grant Key Vault Secrets Officer for ops.')
param keyVaultAdminObjectIds array = []

var namePrefix = toLower('${appName}-${env}')
var dataLakeName = toLower(replace('${appName}${env}lake', '-', ''))
var funcStorageName = toLower(replace('${appName}${env}fnst', '-', ''))

module dataLake 'modules/storage.bicep' = {
  name: 'datalake'
  params: {
    name: dataLakeName
    location: location
    isHnsEnabled: true
  }
}

module funcStorage 'modules/storage.bicep' = {
  name: 'funcstorage'
  params: {
    name: funcStorageName
    location: location
    isHnsEnabled: false
  }
}

module logs 'modules/logs.bicep' = {
  name: 'logs'
  params: {
    namePrefix: namePrefix
    location: location
  }
}

module kv 'modules/keyvault.bicep' = {
  name: 'kv'
  params: {
    name: '${namePrefix}-kv'
    location: location
    adminObjectIds: keyVaultAdminObjectIds
  }
}

module functionApp 'modules/functions.bicep' = {
  name: 'functionapp'
  params: {
    namePrefix: namePrefix
    location: location
    storageAccountName: funcStorage.outputs.name
    appInsightsConnectionString: logs.outputs.appInsightsConnectionString
    dataLakeAccountName: dataLake.outputs.name
  }
}

module rbac 'modules/rbac.bicep' = {
  name: 'rbac'
  params: {
    dataLakeName: dataLake.outputs.name
    keyVaultName: kv.outputs.name
    functionPrincipalId: functionApp.outputs.principalId
  }
}

module swa 'modules/swa.bicep' = {
  name: 'swa'
  params: {
    name: '${namePrefix}-swa'
    location: location
    aadClientId: aadClientId
    aadClientSecretUri: aadClientSecretUri
    linkedFunctionAppId: functionApp.outputs.id
  }
}

output swaHostname string = swa.outputs.defaultHostname
output functionAppName string = functionApp.outputs.name
output functionAppHostname string = functionApp.outputs.hostname
output dataLakeAccountName string = dataLake.outputs.name
output keyVaultName string = kv.outputs.name
