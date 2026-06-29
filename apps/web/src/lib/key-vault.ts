import { DefaultAzureCredential } from "@azure/identity";
import { SecretClient } from "@azure/keyvault-secrets";

const cache = new Map<string, string>();

let secretClient: SecretClient | null = null;

function toSecretName(envName: string): string {
  return envName.toLowerCase().replace(/_/g, "-");
}

function getClient(): SecretClient | null {
  if (secretClient) {
    return secretClient;
  }

  const keyVaultUrl = process.env.KEY_VAULT_URL;

  if (!keyVaultUrl) {
    return null;
  }

  secretClient = new SecretClient(keyVaultUrl, new DefaultAzureCredential());
  return secretClient;
}

export async function getManagedSecret(envName: string): Promise<string | undefined> {
  const fromEnv = process.env[envName];

  if (fromEnv) {
    return fromEnv;
  }

  if (cache.has(envName)) {
    return cache.get(envName);
  }

  const client = getClient();

  if (!client) {
    return undefined;
  }

  try {
    const secret = await client.getSecret(toSecretName(envName));
    const value = secret.value;

    if (!value) {
      return undefined;
    }

    cache.set(envName, value);
    return value;
  } catch {
    return undefined;
  }
}

export async function getRequiredSecret(envName: string): Promise<string> {
  const value = await getManagedSecret(envName);

  if (!value) {
    throw new Error(`Missing required secret: ${envName}`);
  }

  return value;
}