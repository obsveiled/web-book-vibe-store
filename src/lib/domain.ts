import type {
  CartItem,
  ChatAdminChannel,
  ProductFormatAnswer,
  UploadedFilePayload,
} from '@/types/store';

export function formatIDR(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function upsertCartItem(cart: CartItem[], incoming: CartItem): CartItem[] {
  const idx = cart.findIndex((item) => item.productId === incoming.productId);
  if (idx === -1) {
    return [...cart, { ...incoming, quantity: Math.max(1, incoming.quantity) }];
  }
  return cart.map((item, i) =>
    i === idx ? { ...item, quantity: item.quantity + Math.max(1, incoming.quantity) } : item
  );
}

export function updateCartItemQuantity(
  cart: CartItem[],
  productId: string,
  quantity: number
): CartItem[] {
  if (quantity <= 0) {
    return cart.filter((item) => item.productId !== productId);
  }
  return cart.map((item) => (item.productId === productId ? { ...item, quantity } : item));
}

export function removeCartItem(cart: CartItem[], productId: string): CartItem[] {
  return cart.filter((item) => item.productId !== productId);
}

export function calculateCartTotal(cart: CartItem[]): number {
  return cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
}

export function generateInvoiceNumber(date = new Date(), sequence = 1): string {
  const yyyy = date.getUTCFullYear();
  const mm = String(date.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(date.getUTCDate()).padStart(2, '0');
  const seq = String(sequence).padStart(3, '0');
  const rand = Math.random().toString(36).substring(2, 6).toUpperCase().padEnd(4, 'X');
  return `INV-${yyyy}${mm}${dd}-${seq}-${rand}`;
}

export interface InvoiceRenderInput {
  invoiceNumber: string;
  purchaseDate: string;
  buyerName: string;
  buyerContact: string;
  notes: string;
  items: CartItem[];
  totalAmount: number;
  paymentMethodTitle: string;
  formatSubmissions: Array<{
    productId: string;
    productName: string;
    answers: Record<string, string>;
    photoCount: number;
  }>;
  driveFolderUrl?: string;
}

export function renderInvoiceTemplate(template: string, data: InvoiceRenderInput): string {
  const produkList = data.items
    .map(
      (item, i) =>
        `${i + 1}. ${item.name} (x${item.quantity}) — ${formatIDR(item.price * item.quantity)}`
    )
    .join('\n');

  const formatDetail = data.formatSubmissions
    .map((sub) => {
      const lines = Object.entries(sub.answers)
        .filter(([, val]) => val.trim() !== '')
        .map(([key, val]) => `   - ${key}: ${val}`);
      if (sub.photoCount > 0) {
        lines.push(`   - Foto referensi terlampir: ${sub.photoCount} file`);
      }
      return `[${sub.productName}]\n${lines.length > 0 ? lines.join('\n') : '   - (Tidak ada isian tambahan)'}`;
    })
    .join('\n\n');

  const replacements: Record<string, string> = {
    '{{invoice_no}}': data.invoiceNumber,
    '{{tanggal}}': data.purchaseDate,
    '{{nama}}': data.buyerName,
    '{{kontak}}': data.buyerContact,
    '{{produk_list}}': produkList,
    '{{format_detail}}': formatDetail,
    '{{payment_method}}': data.paymentMethodTitle,
    '{{total}}': formatIDR(data.totalAmount),
    '{{catatan}}': data.notes.trim() || '-',
    '{{drive_folder_url}}': data.driveFolderUrl || '(Tersimpan di folder lokal / preview mode)',
  };

  let output = template;
  for (const [token, value] of Object.entries(replacements)) {
    output = output.split(token).join(value);
  }
  return output;
}

export interface DriveUploadInput {
  mainFolderName: string;
  invoiceNumber: string;
  buyerName: string;
  paymentProof?: UploadedFilePayload;
  formatSubmissions: ProductFormatAnswer[];
}

export interface DriveUploadPayload {
  mainFolderName: string;
  invoiceFolderName: string;
  files: UploadedFilePayload[];
}

function sanitizeSegment(str: string): string {
  return str.replace(/[^a-zA-Z0-9_-]+/g, '_').replace(/^_+|_+$/g, '') || 'file';
}

export function buildDriveUploadPayload(input: DriveUploadInput): DriveUploadPayload {
  const cleanBuyer = input.buyerName.trim() || 'Buyer';
  const invoiceFolderName = `${input.invoiceNumber} - ${cleanBuyer}`;
  const files: UploadedFilePayload[] = [];

  if (input.paymentProof) {
    files.push({
      name: `BUKTI_BAYAR_${sanitizeSegment(input.paymentProof.name)}`,
      mimeType: input.paymentProof.mimeType,
      base64: input.paymentProof.base64,
    });
  }

  for (const sub of input.formatSubmissions) {
    const productSlug = sanitizeSegment(sub.productName);
    sub.referencePhotos.forEach((photo, idx) => {
      files.push({
        name: `REF_${productSlug}_${idx + 1}_${sanitizeSegment(photo.name)}`,
        mimeType: photo.mimeType,
        base64: photo.base64,
      });
    });
  }

  return {
    mainFolderName: input.mainFolderName.trim() || 'Orderan Book Store',
    invoiceFolderName,
    files,
  };
}

export function buildChatAdminUrl(channel: ChatAdminChannel, invoiceText: string): string {
  const encoded = encodeURIComponent(invoiceText);
  const target = channel.target.trim();

  if (channel.app === 'whatsapp') {
    let digits = target.replace(/\D/g, '');
    if (digits.startsWith('0')) {
      digits = '62' + digits.slice(1);
    }
    return channel.prefillInvoice
      ? `https://wa.me/${digits}?text=${encoded}`
      : `https://wa.me/${digits}`;
  }

  if (channel.app === 'telegram') {
    const username = target.replace(/^@/, '').replace(/^https?:\/\/t\.me\//, '');
    return channel.prefillInvoice
      ? `https://t.me/${username}?text=${encoded}`
      : `https://t.me/${username}`;
  }

  return target;
}
