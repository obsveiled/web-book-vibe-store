import fs from 'fs';
import path from 'path';
import { NextRequest, NextResponse } from 'next/server';
import { isAdminAuthorized } from '@/lib/auth';
import {
  buildDriveUploadPayload,
  calculateCartTotal,
  generateInvoiceNumber,
  renderInvoiceTemplate,
} from '@/lib/domain';
import { appendOrderAsync, readStoreAsync } from '@/lib/repository';
import type {
  CartItem,
  OrderRecord,
  ProductFormatAnswer,
  UploadedFilePayload,
} from '@/types/store';

export const dynamic = 'force-dynamic';

interface CheckoutBody {
  purchaseDate: string;
  buyerName: string;
  buyerContact: string;
  notes: string;
  items: CartItem[];
  paymentMethodId: string;
  paymentProof?: UploadedFilePayload;
  formatSubmissions: ProductFormatAnswer[];
}

export async function GET(req: NextRequest) {
  if (!isAdminAuthorized(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const db = await readStoreAsync();
  return NextResponse.json({ orders: db.orders });
}

export async function POST(req: NextRequest) {
  const body = (await req.json()) as CheckoutBody;
  if (!body.buyerName?.trim() || !body.buyerContact?.trim() || !body.items?.length) {
    return NextResponse.json(
      { error: 'Nama, kontak, dan minimal 1 produk wajib diisi.' },
      { status: 400 }
    );
  }

  const db = await readStoreAsync();
  const paymentMethod = db.paymentMethods.find((m) => m.id === body.paymentMethodId);
  const paymentMethodTitle = paymentMethod?.title || 'Transfer / Manual';
  const totalAmount = calculateCartTotal(body.items);
  const invoiceNumber = generateInvoiceNumber(new Date(), db.orders.length + 1);

  const drivePayload = buildDriveUploadPayload({
    mainFolderName: db.settings.driveMainFolderName,
    invoiceNumber,
    buyerName: body.buyerName,
    paymentProof: body.paymentProof,
    formatSubmissions: body.formatSubmissions || [],
  });

  const formatSummary = (body.formatSubmissions || []).map((sub) => ({
    productId: sub.productId,
    productName: sub.productName,
    answers: sub.answers,
    photoCount: sub.referencePhotos.length,
  }));

  let driveFolderUrl: string | undefined;
  let driveStatus: OrderRecord['driveStatus'] = 'local_preview';

  let invoiceText = renderInvoiceTemplate(db.settings.invoiceTemplate, {
    invoiceNumber,
    purchaseDate: body.purchaseDate,
    buyerName: body.buyerName,
    buyerContact: body.buyerContact,
    notes: body.notes || '',
    items: body.items,
    totalAmount,
    paymentMethodTitle,
    formatSubmissions: formatSummary,
    driveFolderUrl: undefined,
  });

  const scriptUrl = db.settings.driveScriptUrl?.trim();
  if (scriptUrl) {
    try {
      const gasRes = await fetch(scriptUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...drivePayload,
          invoiceText,
        }),
        redirect: 'follow',
      });
      const gasJson = (await gasRes.json().catch(() => null)) as {
        ok?: boolean;
        folderUrl?: string;
      } | null;
      if (gasRes.ok && gasJson?.ok && gasJson.folderUrl) {
        driveFolderUrl = gasJson.folderUrl;
        driveStatus = 'uploaded';
      } else {
        driveStatus = 'error';
      }
    } catch {
      driveStatus = 'error';
    }
  } else if (!process.env.NETLIFY) {
    try {
      const localFolder = path.join(
        process.cwd(),
        'data',
        'uploads',
        drivePayload.invoiceFolderName
      );
      fs.mkdirSync(localFolder, { recursive: true });
      for (const file of drivePayload.files) {
        if (!file.base64) continue;
        fs.writeFileSync(path.join(localFolder, file.name), Buffer.from(file.base64, 'base64'));
      }
      fs.writeFileSync(path.join(localFolder, 'INVOICE_RINGKASAN.txt'), invoiceText, 'utf-8');
    } catch {
      // Ignore local disk fallback errors in read-only environments
    }
  }

  if (driveFolderUrl) {
    invoiceText = renderInvoiceTemplate(db.settings.invoiceTemplate, {
      invoiceNumber,
      purchaseDate: body.purchaseDate,
      buyerName: body.buyerName,
      buyerContact: body.buyerContact,
      notes: body.notes || '',
      items: body.items,
      totalAmount,
      paymentMethodTitle,
      formatSubmissions: formatSummary,
      driveFolderUrl,
    });
  }

  const order: OrderRecord = {
    id: `ord-${Date.now()}`,
    invoiceNumber,
    purchaseDate: body.purchaseDate,
    buyerName: body.buyerName,
    buyerContact: body.buyerContact,
    notes: body.notes || '',
    items: body.items,
    totalAmount,
    paymentMethodId: body.paymentMethodId,
    paymentMethodTitle,
    paymentProofName: body.paymentProof?.name,
    formatSubmissions: formatSummary,
    driveFolderUrl,
    driveStatus,
    invoiceText,
    createdAt: new Date().toISOString(),
  };

  await appendOrderAsync(order);
  const buyerOrder = { ...order, driveFolderUrl: undefined };
  return NextResponse.json({ ok: true, order: buyerOrder });
}
