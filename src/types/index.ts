export type Language = 'mr' | 'en';

export type GraphicType =
  | 'soya'
  | 'punjab_wheat'
  | 'kadba'
  | 'silage'
  | 'bhopal_wheat'
  | 'tur_phalli'
  | 'tur_bhusa'
  | 'chana'
  | 'haripatti'
  | 'tush'
  | 'generic';

export interface StockItem {
  id: string;
  order: number;
  nameEn: string;
  nameMr: string;
  quantityEn: string;
  quantityMr: string;
  packingEn: string;
  packingMr: string;
  available: boolean;
  imageUrl: string;
  graphicType: GraphicType;
  isDefaultSeed?: boolean;
}

export interface OwnerProfile {
  fullNameMr: string;
  fullNameEn: string;
  roleMr: string;
  roleEn: string;
  introMr: string;
  introEn: string;
  photoUrl: string;
  phone: string;
  whatsapp: string;
  locationMr: string;
  locationEn: string;
}

export type EnquiryStatus = 'new' | 'contacted' | 'closed';

export interface EnquiryRecord {
  id: string;
  customerName: string;
  phone: string;
  product: string;
  quantity: string;
  city: string;
  message: string;
  status: EnquiryStatus;
  createdAtMs?: number;
}
