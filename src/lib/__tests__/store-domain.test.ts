import { describe, expect, it } from 'vitest';
import {
  buildChatAdminUrl,
  buildDriveUploadPayload,
  calculateCartTotal,
  formatIDR,
  generateInvoiceNumber,
  renderInvoiceTemplate,
  upsertCartItem,
  updateCartItemQuantity,
  removeCartItem,
} from '@/lib/domain';
import type { CartItem, ChatAdminChannel } from '@/types/store';

describe('Cart Calculations & Mutations', () => {
  it('adds new item and increments quantity when item already exists', () => {
    const initial: CartItem[] = [];
    const added = upsertCartItem(initial, {
      productId: 'p1',
      name: 'Desain Cover Novel',
      category: 'Cover Design',
      price: 150000,
      quantity: 1,
    });
    expect(added).toHaveLength(1);
    expect(added[0].quantity).toBe(1);

    const incremented = upsertCartItem(added, {
      productId: 'p1',
      name: 'Desain Cover Novel',
      category: 'Cover Design',
      price: 150000,
      quantity: 2,
    });
    expect(incremented).toHaveLength(1);
    expect(incremented[0].quantity).toBe(3);
  });

  it('updates quantity and removes item when quantity <= 0', () => {
    const cart: CartItem[] = [
      { productId: 'p1', name: 'Cover A', category: 'Cover', price: 100000, quantity: 2 },
      { productId: 'p2', name: 'Layout B', category: 'Layout', price: 75000, quantity: 1 },
    ];
    const updated = updateCartItemQuantity(cart, 'p1', 4);
    expect(updated[0].quantity).toBe(4);
    expect(calculateCartTotal(updated)).toBe(475000);

    const zeroed = updateCartItemQuantity(updated, 'p1', 0);
    expect(zeroed).toHaveLength(1);
    expect(zeroed[0].productId).toBe('p2');

    const removed = removeCartItem(zeroed, 'p2');
    expect(removed).toHaveLength(0);
    expect(calculateCartTotal(removed)).toBe(0);
  });

  it('formats IDR currency cleanly', () => {
    expect(formatIDR(150000)).toContain('150.000');
  });
});

describe('Invoice Generation & Template Engine', () => {
  it('generates deterministic invoice number format', () => {
    const inv = generateInvoiceNumber(new Date('2026-12-15T10:00:00Z'), 7);
    expect(inv).toMatch(/^INV-20261215-007-[A-Z0-9]{4}$/);
  });

  it('renders seller-customizable invoice wording with all dynamic placeholders', () => {
    const template = [
      '=== INVOICE {{invoice_no}} ===',
      'Tanggal: {{tanggal}}',
      'Nama: {{nama}}',
      'Kontak: {{kontak}}',
      'Produk:',
      '{{produk_list}}',
      'Format Pembelian:',
      '{{format_detail}}',
      'Metode Bayar: {{payment_method}}',
      'Total: {{total}}',
      'Catatan: {{catatan}}',
      'Folder Bukti & File: {{drive_folder_url}}',
    ].join('\n');

    const rendered = renderInvoiceTemplate(template, {
      invoiceNumber: 'INV-20261215-001-ABCD',
      purchaseDate: '2026-12-15',
      buyerName: 'Rina',
      buyerContact: '@rina.design',
      notes: 'Tolong nuansa vintage',
      items: [
        { productId: 'p1', name: 'Cover Buku Fiksi', category: 'Cover', price: 150000, quantity: 2 },
      ],
      totalAmount: 300000,
      paymentMethodTitle: 'QRIS Atelier',
      formatSubmissions: [
        {
          productId: 'p1',
          productName: 'Cover Buku Fiksi',
          answers: { 'Judul Buku': 'Senja di Sumenep', 'Nuansa Warna': 'Terracotta & Krem' },
          photoCount: 2,
        },
      ],
      driveFolderUrl: 'https://drive.google.com/drive/folders/abc123',
    });

    expect(rendered).toContain('INV-20261215-001-ABCD');
    expect(rendered).toContain('Rina');
    expect(rendered).toContain('Cover Buku Fiksi (x2)');
    expect(rendered).toContain('Judul Buku: Senja di Sumenep');
    expect(rendered).toContain('Foto referensi terlampir: 2 file');
    expect(rendered).toContain('QRIS Atelier');
    expect(rendered).toContain('https://drive.google.com/drive/folders/abc123');
  });
});

describe('Google Drive Payload & Chat Admin URL Builder', () => {
  it('bundles payment proof and per-product reference photos into one per-invoice folder payload', () => {
    const payload = buildDriveUploadPayload({
      mainFolderName: 'Orderan Book Store',
      invoiceNumber: 'INV-20261215-001-ABCD',
      buyerName: 'Rina',
      paymentProof: { name: 'bukti-tf.jpg', mimeType: 'image/jpeg', base64: 'AAAA' },
      formatSubmissions: [
        {
          productId: 'p1',
          productName: 'Cover Buku',
          answers: { Judul: 'Senja' },
          referencePhotos: [
            { name: 'ref1.png', mimeType: 'image/png', base64: 'BBBB' },
          ],
        },
      ],
    });

    expect(payload.mainFolderName).toBe('Orderan Book Store');
    expect(payload.invoiceFolderName).toBe('INV-20261215-001-ABCD - Rina');
    expect(payload.files).toHaveLength(2);
    expect(payload.files[0].name).toContain('BUKTI_BAYAR_');
    expect(payload.files[1].name).toContain('REF_Cover_Buku_');
  });

  it('builds WhatsApp and Telegram chat admin URLs with prefilled invoice text', () => {
    const wa: ChatAdminChannel = {
      id: 'wa1',
      app: 'whatsapp',
      label: 'WhatsApp Admin',
      target: '081234567890',
      prefillInvoice: true,
    };
    const waUrl = buildChatAdminUrl(wa, 'Halo Admin, ini invoice saya');
    expect(waUrl).toBe('https://wa.me/6281234567890?text=Halo%20Admin%2C%20ini%20invoice%20saya');

    const tg: ChatAdminChannel = {
      id: 'tg1',
      app: 'telegram',
      label: 'Telegram Admin',
      target: '@atelieradmin',
      prefillInvoice: true,
    };
    const tgUrl = buildChatAdminUrl(tg, 'Order #1');
    expect(tgUrl).toBe('https://t.me/atelieradmin?text=Order%20%231');
  });
});
