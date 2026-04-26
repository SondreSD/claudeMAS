@description('Storage account name (3-24 lowercase alphanumeric).')
param name string

param location string

@description('Enable hierarchical namespace (ADLS Gen 2). True for the data lake; false for Functions runtime storage.')
param isHnsEnabled bool

resource storage 'Microsoft.Storage/storageAccounts@2023-05-01' = {
  name: name
  location: location
  kind: 'StorageV2'
  sku: {
    name: 'Standard_LRS'
  }
  properties: {
    isHnsEnabled: isHnsEnabled
    minimumTlsVersion: 'TLS1_2'
    allowBlobPublicAccess: false
    allowSharedKeyAccess: !isHnsEnabled
    supportsHttpsTrafficOnly: true
    networkAcls: {
      defaultAction: 'Allow'
      bypass: 'AzureServices'
    }
  }
}

output id string = storage.id
output name string = storage.name
