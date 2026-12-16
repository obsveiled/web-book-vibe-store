import fs from 'fs';
import os from 'os';
import path from 'path';
import { afterEach, describe, expect, it } from 'vitest';
import {
  appendOrder,
  deletePaymentMethodById,
  deleteProductById,
  readStore,
  updateStoreSettings,
  upsertPaymentMethod,
  upsertProduct,
} from '@/lib/repository';

const tempFiles: string[] = [];

function createTempStorePath(): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'bookstore-test-'));
  const filePath = path.join(dir, 'store.json');
  tempFiles.push(dir);
  return filePath;
}

afterEach(() => {
  for (const dir of tempFiles.splice(0)) {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

describe('Store Repository CRUD', () => {
  it('initializes default seed data when store file does not exist', () => {
    const dbPath = createTempStorePath();
    const db = readStore(dbPath);
    expect(db.products.length).toBeGreaterThan(0);
    expect(db.paymentMethods.length).toBeGreaterThan(0);
    expect(db.settings.storeName).toBe('Atelier Halaman');
  });

  it('adds, updates, and deletes a product', () => {
    const dbPath = createTempStorePath();
    const newProd = {
      id: 'prod-test-1',
      category: 'Cover Design',
      name: 'Desain Zine Indie',
      price: 85000,
      images: [],
      description: 'Layout zine 16 halaman',
      formatFields: [],
      requiresReferencePhotos: true,
      createdAt: new Date().toISOString(),
    };

    const afterAdd = upsertProduct(newProd, dbPath);
    expect(afterAdd.some((p) => p.id === 'prod-test-1')).toBe(true);

    const afterUpdate = upsertProduct({ ...newProd, price: 99000 }, dbPath);
    expect(afterUpdate.find((p) => p.id === 'prod-test-1')?.price).toBe(99000);

    const afterDelete = deleteProductById('prod-test-1', dbPath);
    expect(afterDelete.some((p) => p.id === 'prod-test-1')).toBe(false);
  });

  it('adds and deletes payment methods, updates settings, and appends orders', () => {
    const dbPath = createTempStorePath();
    const addedPay = upsertPaymentMethod(
      { id: 'pay-new', title: 'Bank Mandiri', description: '99887766' },
      dbPath
    );
    expect(addedPay.some((m) => m.id === 'pay-new')).toBe(true);

    const afterDelPay = deletePaymentMethodById('pay-new', dbPath);
    expect(afterDelPay.some((m) => m.id === 'pay-new')).toBe(false);

    const db = readStore(dbPath);
    const updatedSettings = updateStoreSettings(
      { ...db.settings, storeName: 'Toko Buku Baru' },
      dbPath
    );
    expect(updatedSettings.storeName).toBe('Toko Buku Baru');

    const order = appendOrder(
      {
        id: 'ord-1',
        invoiceNumber: 'INV-20261215-001-TEST',
        purchaseDate: '2026-12-15',
        buyerName: 'Sinta',
        buyerContact: '081234567',
        notes: '-',
        items: [],
        totalAmount: 150000,
        paymentMethodId: 'pay-qris',
        paymentMethodTitle: 'QRIS',
        formatSubmissions: [],
        driveStatus: 'local_preview',
        invoiceText: 'INV TEXT',
        createdAt: new Date().toISOString(),
      },
      dbPath
    );
    expect(order.invoiceNumber).toBe('INV-20261215-001-TEST');
    expect(readStore(dbPath).orders).toHaveLength(1);
  });
});
