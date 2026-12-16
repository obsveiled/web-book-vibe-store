export type FormatFieldType = 'text' | 'textarea' | 'select';

export interface ProductFormatField {
  id: string;
  label: string;
  type: FormatFieldType;
  placeholder?: string;
  options?: string[];
  required: boolean;
}

export interface Product {
  id: string;
  category: string;
  name: string;
  price: number;
  images: string[];
  description: string;
  formatFields: ProductFormatField[];
  requiresReferencePhotos: boolean;
  referencePhotoHint?: string;
  createdAt: string;
}

export interface PaymentMethod {
  id: string;
  title: string;
  description: string;
  image?: string;
}

export interface SocialLink {
  id: string;
  platform: string;
  label: string;
  url: string;
}

export type ChatAppType = 'whatsapp' | 'telegram' | 'instagram' | 'line' | 'custom';

export interface ChatAdminChannel {
  id: string;
  app: ChatAppType;
  label: string;
  target: string;
  prefillInvoice: boolean;
}

export interface ContactPageSettings {
  title: string;
  bio: string;
  portfolioUrl?: string;
  portfolioLabel?: string;
  coverImage?: string;
}

export interface StoreSettings {
  storeName: string;
  tagline: string;
  bannerDescription: string;
  bannerImage?: string;
  invoiceTemplate: string;
  driveScriptUrl: string;
  driveMainFolderName: string;
  socialLinks: SocialLink[];
  chatChannels: ChatAdminChannel[];
  contactPage?: ContactPageSettings;
}

export interface StoreDatabase {
  settings: StoreSettings;
  products: Product[];
  paymentMethods: PaymentMethod[];
  orders: OrderRecord[];
}

export interface CartItem {
  productId: string;
  name: string;
  category: string;
  price: number;
  image?: string;
  quantity: number;
}

export interface UploadedFilePayload {
  name: string;
  mimeType: string;
  base64: string;
}

export interface ProductFormatAnswer {
  productId: string;
  productName: string;
  answers: Record<string, string>;
  referencePhotos: UploadedFilePayload[];
}

export interface OrderRecord {
  id: string;
  invoiceNumber: string;
  purchaseDate: string;
  buyerName: string;
  buyerContact: string;
  notes: string;
  items: CartItem[];
  totalAmount: number;
  paymentMethodId: string;
  paymentMethodTitle: string;
  paymentProofName?: string;
  formatSubmissions: Array<{
    productId: string;
    productName: string;
    answers: Record<string, string>;
    photoCount: number;
  }>;
  driveFolderUrl?: string;
  driveStatus: 'uploaded' | 'local_preview' | 'error';
  invoiceText: string;
  createdAt: string;
}
