import fs from 'fs';
import path from 'path';
import { DEFAULT_STORE_DATA } from '@/lib/default-data';
import type { OrderRecord, PaymentMethod, Product, StoreDatabase, StoreSettings } from '@/types/store';

export function getStoreFilePath(customPath?: string): string {
  if (customPath) return customPath;
  if (process.env.STORE_DATA_PATH) return process.env.STORE_DATA_PATH;
  if (process.env.NETLIFY) return '/tmp/atelier-store.json';
  return path.join(process.cwd(), 'data', 'store.json');
}

function isNetlifyBlobsAvailable(): boolean {
  return Boolean(process.env.NETLIFY_BLOBS_CONTEXT);
}

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`Operation timed out after ${ms}ms`)), ms);
    promise
      .then((val) => {
        clearTimeout(timer);
        resolve(val);
      })
      .catch((err) => {
        clearTimeout(timer);
        reject(err);
      });
  });
}

async function getNetlifyBlobStore() {
  const { getStore } = await import('@netlify/blobs');
  return getStore('atelier-halaman-store');
}

export function readStore(customPath?: string): StoreDatabase {
  const filePath = getStoreFilePath(customPath);
  if (!fs.existsSync(filePath)) {
    try {
      fs.mkdirSync(path.dirname(filePath), { recursive: true });
      fs.writeFileSync(filePath, JSON.stringify(DEFAULT_STORE_DATA, null, 2), 'utf-8');
    } catch {
      return structuredClone(DEFAULT_STORE_DATA);
    }
    return structuredClone(DEFAULT_STORE_DATA);
  }
  const raw = fs.readFileSync(filePath, 'utf-8');
  return JSON.parse(raw) as StoreDatabase;
}

export function writeStore(data: StoreDatabase, customPath?: string): void {
  const filePath = getStoreFilePath(customPath);
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
}

export async function readStoreAsync(customPath?: string): Promise<StoreDatabase> {
  if (!customPath && isNetlifyBlobsAvailable()) {
    try {
      const store = await getNetlifyBlobStore();
      const data = (await withTimeout(
        store.get('store.json', { type: 'json' }),
        2500
      )) as StoreDatabase | null;
      if (data) return data;
      const seeded = structuredClone(DEFAULT_STORE_DATA);
      await withTimeout(store.setJSON('store.json', seeded), 2500);
      return seeded;
    } catch (err) {
      console.error('Netlify Blobs read fallback:', err);
    }
  }
  return readStore(customPath);
}

export async function writeStoreAsync(data: StoreDatabase, customPath?: string): Promise<void> {
  if (!customPath && isNetlifyBlobsAvailable()) {
    try {
      const store = await getNetlifyBlobStore();
      await withTimeout(store.setJSON('store.json', data), 3000);
      return;
    } catch (err) {
      console.error('Netlify Blobs write fallback:', err);
    }
  }
  writeStore(data, customPath);
}

export function upsertProduct(product: Product, customPath?: string): Product[] {
  const db = readStore(customPath);
  const idx = db.products.findIndex((p) => p.id === product.id);
  if (idx === -1) {
    db.products.unshift(product);
  } else {
    db.products[idx] = product;
  }
  writeStore(db, customPath);
  return db.products;
}

export async function upsertProductAsync(
  product: Product,
  customPath?: string
): Promise<Product[]> {
  const db = await readStoreAsync(customPath);
  const idx = db.products.findIndex((p) => p.id === product.id);
  if (idx === -1) {
    db.products.unshift(product);
  } else {
    db.products[idx] = product;
  }
  await writeStoreAsync(db, customPath);
  return db.products;
}

export function deleteProductById(productId: string, customPath?: string): Product[] {
  const db = readStore(customPath);
  db.products = db.products.filter((p) => p.id !== productId);
  writeStore(db, customPath);
  return db.products;
}

export async function deleteProductByIdAsync(
  productId: string,
  customPath?: string
): Promise<Product[]> {
  const db = await readStoreAsync(customPath);
  db.products = db.products.filter((p) => p.id !== productId);
  await writeStoreAsync(db, customPath);
  return db.products;
}

export function upsertPaymentMethod(method: PaymentMethod, customPath?: string): PaymentMethod[] {
  const db = readStore(customPath);
  const idx = db.paymentMethods.findIndex((m) => m.id === method.id);
  if (idx === -1) {
    db.paymentMethods.push(method);
  } else {
    db.paymentMethods[idx] = method;
  }
  writeStore(db, customPath);
  return db.paymentMethods;
}

export async function upsertPaymentMethodAsync(
  method: PaymentMethod,
  customPath?: string
): Promise<PaymentMethod[]> {
  const db = await readStoreAsync(customPath);
  const idx = db.paymentMethods.findIndex((m) => m.id === method.id);
  if (idx === -1) {
    db.paymentMethods.push(method);
  } else {
    db.paymentMethods[idx] = method;
  }
  await writeStoreAsync(db, customPath);
  return db.paymentMethods;
}

export function deletePaymentMethodById(methodId: string, customPath?: string): PaymentMethod[] {
  const db = readStore(customPath);
  db.paymentMethods = db.paymentMethods.filter((m) => m.id !== methodId);
  writeStore(db, customPath);
  return db.paymentMethods;
}

export async function deletePaymentMethodByIdAsync(
  methodId: string,
  customPath?: string
): Promise<PaymentMethod[]> {
  const db = await readStoreAsync(customPath);
  db.paymentMethods = db.paymentMethods.filter((m) => m.id !== methodId);
  await writeStoreAsync(db, customPath);
  return db.paymentMethods;
}

export function updateStoreSettings(settings: StoreSettings, customPath?: string): StoreSettings {
  const db = readStore(customPath);
  db.settings = settings;
  writeStore(db, customPath);
  return db.settings;
}

export async function updateStoreSettingsAsync(
  settings: StoreSettings,
  customPath?: string
): Promise<StoreSettings> {
  const db = await readStoreAsync(customPath);
  db.settings = settings;
  await writeStoreAsync(db, customPath);
  return db.settings;
}

export function appendOrder(order: OrderRecord, customPath?: string): OrderRecord {
  const db = readStore(customPath);
  db.orders.unshift(order);
  writeStore(db, customPath);
  return order;
}

export async function appendOrderAsync(
  order: OrderRecord,
  customPath?: string
): Promise<OrderRecord> {
  const db = await readStoreAsync(customPath);
  db.orders.unshift(order);
  await writeStoreAsync(db, customPath);
  return order;
}
