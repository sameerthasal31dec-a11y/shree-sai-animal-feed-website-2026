import React, { useEffect, useState } from 'react';
import { signInWithPopup, signOut, User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import {
  Check,
  Edit3,
  Inbox,
  LogOut,
  MessageCircle,
  Package,
  Phone,
  Plus,
  Save,
  ShieldCheck,
  Trash2,
  Upload,
  UserCheck,
  X,
} from 'lucide-react';
import {
  DEFAULT_GRAPHIC_PHOTOS,
  DEFAULT_OWNER_PROFILE,
  INITIAL_STOCK_ITEMS,
} from '../data/defaults';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from '../lib/firebase';
import {
  buildTelUrl,
  buildWhatsAppUrl,
  clampString,
  compressImageFile,
  FIELD_LIMITS,
  generateSafeDocId,
  isSafeImageUrl,
  OPTIONAL_PHONE_REGEX,
} from '../lib/utils';
import {
  EnquiryRecord,
  EnquiryStatus,
  GraphicType,
  Language,
  OwnerProfile,
  StockItem,
} from '../types';
import { FodderGraphic } from './FodderGraphics';

interface AdminModalProps {
  open: boolean;
  onClose: () => void;
  lang: Language;
  user: User | null;
  isAdmin: boolean;
  authReady: boolean;
  stockItems: StockItem[];
  hasFirestoreStock: boolean;
  ownerProfile: OwnerProfile;
}

type AdminTab = 'stock' | 'owner' | 'enquiries';

const GRAPHIC_OPTIONS: { value: GraphicType; label: string }[] = [
  { value: 'soya', label: 'Soybean Husk' },
  { value: 'punjab_wheat', label: 'Punjab Wheat Straw' },
  { value: 'kadba', label: 'Kadba Kutti' },
  { value: 'silage', label: 'Corn Silage' },
  { value: 'bhopal_wheat', label: 'Bhopal Wheat Straw' },
  { value: 'tur_phalli', label: 'Tur Phalli (Pods)' },
  { value: 'tur_bhusa', label: 'Tur Bhusa (Machine)' },
  { value: 'chana', label: 'Chana Bhusa (Gram Husk)' },
  { value: 'haripatti', label: 'Haripatti' },
  { value: 'tush', label: 'Tush Bhusa' },
  { value: 'generic', label: 'General Dry Fodder' },
];

export const AdminModal: React.FC<AdminModalProps> = ({
  open,
  onClose,
  lang,
  user,
  isAdmin,
  authReady,
  stockItems,
  hasFirestoreStock,
  ownerProfile,
}) => {
  const [activeTab, setActiveTab] = useState<AdminTab>('stock');
  const [statusNotice, setStatusNotice] = useState('');
  const [errorNotice, setErrorNotice] = useState('');
  const [busy, setBusy] = useState(false);

  // Editing stock state
  const [editingItem, setEditingItem] = useState<StockItem | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [newItem, setNewItem] = useState({
    order: stockItems.length + 1,
    nameEn: '',
    nameMr: '',
    quantityEn: '',
    quantityMr: '',
    packingEn: '',
    packingMr: '',
    available: true,
    imageUrl: '',
    graphicType: 'generic' as GraphicType,
  });

  // Owner profile draft
  const [ownerDraft, setOwnerDraft] = useState<OwnerProfile>(ownerProfile);

  // Admin-only enquiries list
  const [enquiries, setEnquiries] = useState<EnquiryRecord[]>([]);
  const [enquiriesLoading, setEnquiriesLoading] = useState(false);

  useEffect(() => {
    setOwnerDraft(ownerProfile);
  }, [ownerProfile]);

  useEffect(() => {
    setNewItem((prev) => ({ ...prev, order: stockItems.length + 1 }));
  }, [stockItems.length]);

  // Subscribe to enquiries ONLY when modal is open and user is a verified admin
  useEffect(() => {
    if (!open || !authReady || !user || !isAdmin || activeTab !== 'enquiries') {
      return;
    }
    setEnquiriesLoading(true);
    const q = query(
      collection(db, 'enquiries'),
      orderBy('createdAt', 'desc'),
      limit(50)
    );
    const unsubscribe = onSnapshot(
      q,
      (snap) => {
        const rows: EnquiryRecord[] = snap.docs.map((d) => {
          const data = d.data();
          const createdTs = data.createdAt;
          return {
            id: d.id,
            customerName: String(data.customerName || ''),
            phone: String(data.phone || ''),
            product: String(data.product || ''),
            quantity: String(data.quantity || ''),
            city: String(data.city || ''),
            message: String(data.message || ''),
            status: (data.status as EnquiryStatus) || 'new',
            createdAtMs:
              createdTs && typeof createdTs.toMillis === 'function'
                ? createdTs.toMillis()
                : undefined,
          };
        });
        setEnquiries(rows);
        setEnquiriesLoading(false);
      },
      (err) => {
        setEnquiriesLoading(false);
        setErrorNotice('Unable to load enquiries.');
        try {
          handleFirestoreError(err, OperationType.LIST, 'enquiries');
        } catch {
          // logged
        }
      }
    );
    return unsubscribe;
  }, [open, authReady, user, isAdmin, activeTab]);

  if (!open) return null;

  const flashSuccess = (msg: string) => {
    setErrorNotice('');
    setStatusNotice(msg);
    setTimeout(() => setStatusNotice(''), 4000);
  };

  const handleSignIn = async () => {
    setErrorNotice('');
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const code = (err as { code?: string })?.code || '';
      if (code === 'auth/unauthorized-domain') {
        setErrorNotice(
          `Domain "${window.location.hostname}" is not authorized yet. Add it in Firebase Console → Authentication → Settings → Authorized domains.`
        );
      } else {
        setErrorNotice(
          err instanceof Error ? err.message : 'Google Sign-In failed. Please try again.'
        );
      }
    }
  };

  const handleSignOut = async () => {
    setErrorNotice('');
    await signOut(auth);
  };

  const handlePublishInitialStock = async () => {
    setBusy(true);
    setErrorNotice('');
    try {
      const batch = writeBatch(db);
      for (const item of INITIAL_STOCK_ITEMS) {
        const ref = doc(db, 'stockItems', item.id);
        batch.set(ref, {
          order: item.order,
          nameEn: clampString(item.nameEn, FIELD_LIMITS.stockName),
          nameMr: clampString(item.nameMr, FIELD_LIMITS.stockName),
          quantityEn: clampString(item.quantityEn, FIELD_LIMITS.stockQuantity),
          quantityMr: clampString(item.quantityMr, FIELD_LIMITS.stockQuantity),
          packingEn: clampString(item.packingEn, FIELD_LIMITS.stockPacking),
          packingMr: clampString(item.packingMr, FIELD_LIMITS.stockPacking),
          available: item.available,
          imageUrl: item.imageUrl,
          graphicType: item.graphicType,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      // Remove legacy item #7 if previously seeded before replacement with Maka Dane
      if (stockItems.some((s) => s.id === 'machine-tur-bhusa')) {
        batch.delete(doc(db, 'stockItems', 'machine-tur-bhusa'));
      }
      await batch.commit();
      flashSuccess('Synced all 10 latest dry fodder stock items & images to Firestore.');
    } catch (err) {
      setErrorNotice('Failed to sync stock items to Firestore.');
      try {
        handleFirestoreError(err, OperationType.WRITE, 'stockItems');
      } catch {
        // logged
      }
    } finally {
      setBusy(false);
    }
  };

  const handlePhotoUpload = async (
    file: File | null,
    onDone: (compressedDataUrl: string) => void
  ) => {
    if (!file) return;
    setErrorNotice('');
    try {
      const dataUrl = await compressImageFile(file, 720);
      onDone(dataUrl);
      flashSuccess('Photo compressed and ready. Click Save to publish.');
    } catch (err) {
      setErrorNotice(err instanceof Error ? err.message : 'Could not process selected photo.');
    }
  };

  const handleSaveStockItem = async (item: StockItem) => {
    const cleanNameEn = clampString(item.nameEn, FIELD_LIMITS.stockName);
    const cleanNameMr = clampString(item.nameMr, FIELD_LIMITS.stockName);
    if (!cleanNameEn || !cleanNameMr) {
      setErrorNotice('Both English and Marathi product names are required.');
      return;
    }
    const cleanImage = item.imageUrl.trim();
    if (cleanImage && !isSafeImageUrl(cleanImage)) {
      setErrorNotice('Image URL must be a valid https:// URL or uploaded photo.');
      return;
    }

    setBusy(true);
    setErrorNotice('');
    const path = `stockItems/${item.id}`;
    try {
      if (item.isDefaultSeed || !hasFirestoreStock) {
        await setDoc(doc(db, 'stockItems', item.id), {
          order: Math.max(1, Math.min(1000, Math.round(Number(item.order) || 1))),
          nameEn: cleanNameEn,
          nameMr: cleanNameMr,
          quantityEn: clampString(item.quantityEn, FIELD_LIMITS.stockQuantity),
          quantityMr: clampString(item.quantityMr, FIELD_LIMITS.stockQuantity),
          packingEn: clampString(item.packingEn, FIELD_LIMITS.stockPacking),
          packingMr: clampString(item.packingMr, FIELD_LIMITS.stockPacking),
          available: Boolean(item.available),
          imageUrl: cleanImage.slice(0, FIELD_LIMITS.imageUrl),
          graphicType: item.graphicType,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } else {
        await updateDoc(doc(db, 'stockItems', item.id), {
          order: Math.max(1, Math.min(1000, Math.round(Number(item.order) || 1))),
          nameEn: cleanNameEn,
          nameMr: cleanNameMr,
          quantityEn: clampString(item.quantityEn, FIELD_LIMITS.stockQuantity),
          quantityMr: clampString(item.quantityMr, FIELD_LIMITS.stockQuantity),
          packingEn: clampString(item.packingEn, FIELD_LIMITS.stockPacking),
          packingMr: clampString(item.packingMr, FIELD_LIMITS.stockPacking),
          available: Boolean(item.available),
          imageUrl: cleanImage.slice(0, FIELD_LIMITS.imageUrl),
          graphicType: item.graphicType,
          updatedAt: serverTimestamp(),
        });
      }
      setEditingItem(null);
      flashSuccess('Stock item saved to Firestore.');
    } catch (err) {
      setErrorNotice('Failed to save stock item.');
      try {
        handleFirestoreError(err, OperationType.UPDATE, path);
      } catch {
        // logged
      }
    } finally {
      setBusy(false);
    }
  };

  const handleToggleAvailability = async (item: StockItem) => {
    await handleSaveStockItem({ ...item, available: !item.available });
  };

  const handleAddNewStockItem = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanNameEn = clampString(newItem.nameEn, FIELD_LIMITS.stockName);
    const cleanNameMr = clampString(newItem.nameMr, FIELD_LIMITS.stockName);
    if (!cleanNameEn || !cleanNameMr) {
      setErrorNotice('Please enter both English and Marathi product names.');
      return;
    }
    const cleanImage = newItem.imageUrl.trim();
    if (cleanImage && !isSafeImageUrl(cleanImage)) {
      setErrorNotice('Image URL must start with https:// or be an uploaded photo.');
      return;
    }

    setBusy(true);
    setErrorNotice('');
    const newId = generateSafeDocId('fodder');
    const path = `stockItems/${newId}`;
    try {
      await setDoc(doc(db, 'stockItems', newId), {
        order: Math.max(1, Math.min(1000, Math.round(Number(newItem.order) || stockItems.length + 1))),
        nameEn: cleanNameEn,
        nameMr: cleanNameMr,
        quantityEn: clampString(newItem.quantityEn, FIELD_LIMITS.stockQuantity),
        quantityMr: clampString(newItem.quantityMr, FIELD_LIMITS.stockQuantity),
        packingEn: clampString(newItem.packingEn, FIELD_LIMITS.stockPacking),
        packingMr: clampString(newItem.packingMr, FIELD_LIMITS.stockPacking),
        available: newItem.available,
        imageUrl: cleanImage.slice(0, FIELD_LIMITS.imageUrl),
        graphicType: newItem.graphicType,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setShowAddForm(false);
      setNewItem({
        order: stockItems.length + 2,
        nameEn: '',
        nameMr: '',
        quantityEn: '',
        quantityMr: '',
        packingEn: '',
        packingMr: '',
        available: true,
        imageUrl: '',
        graphicType: 'generic',
      });
      flashSuccess('New fodder product added to live website.');
    } catch (err) {
      setErrorNotice('Could not add new stock item.');
      try {
        handleFirestoreError(err, OperationType.CREATE, path);
      } catch {
        // logged
      }
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteStockItem = async (id: string) => {
    setBusy(true);
    setErrorNotice('');
    const path = `stockItems/${id}`;
    try {
      await deleteDoc(doc(db, 'stockItems', id));
      setConfirmDeleteId(null);
      flashSuccess('Stock item deleted.');
    } catch (err) {
      setErrorNotice('Failed to delete stock item.');
      try {
        handleFirestoreError(err, OperationType.DELETE, path);
      } catch {
        // logged
      }
    } finally {
      setBusy(false);
    }
  };

  const handleSaveOwnerProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanPhone = clampString(ownerDraft.phone, FIELD_LIMITS.phone);
    const cleanWa = clampString(ownerDraft.whatsapp, FIELD_LIMITS.phone);
    if (!OPTIONAL_PHONE_REGEX.test(cleanPhone) || !OPTIONAL_PHONE_REGEX.test(cleanWa)) {
      setErrorNotice('Phone and WhatsApp numbers may only contain digits, +, -, or spaces.');
      return;
    }
    const cleanPhoto = ownerDraft.photoUrl.trim();
    if (cleanPhoto && !isSafeImageUrl(cleanPhoto)) {
      setErrorNotice('Owner photo must be a valid https:// URL or an uploaded photo.');
      return;
    }

    setBusy(true);
    setErrorNotice('');
    const path = 'siteProfile/owner';
    try {
      await setDoc(doc(db, 'siteProfile', 'owner'), {
        fullNameMr: clampString(ownerDraft.fullNameMr, FIELD_LIMITS.ownerName),
        fullNameEn: clampString(ownerDraft.fullNameEn, FIELD_LIMITS.ownerName),
        roleMr: clampString(ownerDraft.roleMr, FIELD_LIMITS.ownerRole),
        roleEn: clampString(ownerDraft.roleEn, FIELD_LIMITS.ownerRole),
        introMr: clampString(ownerDraft.introMr, FIELD_LIMITS.ownerIntro),
        introEn: clampString(ownerDraft.introEn, FIELD_LIMITS.ownerIntro),
        photoUrl: cleanPhoto.slice(0, FIELD_LIMITS.imageUrl),
        phone: cleanPhone,
        whatsapp: cleanWa,
        locationMr: clampString(ownerDraft.locationMr, FIELD_LIMITS.ownerLocation),
        locationEn: clampString(ownerDraft.locationEn, FIELD_LIMITS.ownerLocation),
        updatedAt: serverTimestamp(),
      });
      flashSuccess('Owner profile updated and published to website.');
    } catch (err) {
      setErrorNotice('Failed to update owner profile.');
      try {
        handleFirestoreError(err, OperationType.WRITE, path);
      } catch {
        // logged
      }
    } finally {
      setBusy(false);
    }
  };

  const handleUpdateEnquiryStatus = async (id: string, status: EnquiryStatus) => {
    const path = `enquiries/${id}`;
    try {
      await updateDoc(doc(db, 'enquiries', id), {
        status,
        updatedAt: serverTimestamp(),
      });
      flashSuccess(`Enquiry marked as ${status}.`);
    } catch (err) {
      setErrorNotice('Failed to update enquiry status.');
      try {
        handleFirestoreError(err, OperationType.UPDATE, path);
      } catch {
        // logged
      }
    }
  };

  const handleDeleteEnquiry = async (id: string) => {
    const path = `enquiries/${id}`;
    try {
      await deleteDoc(doc(db, 'enquiries', id));
      flashSuccess('Enquiry removed.');
    } catch (err) {
      setErrorNotice('Failed to delete enquiry.');
      try {
        handleFirestoreError(err, OperationType.DELETE, path);
      } catch {
        // logged
      }
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Shree Sai Admin CMS"
    >
      <div className="bg-white w-full max-w-5xl max-h-[92vh] rounded-3xl shadow-2xl border border-[#dcece1] flex flex-col overflow-hidden">
        {/* Modal Header */}
        <div className="bg-[#196e35] text-white px-6 py-4 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-white/15 shrink-0">
              <ShieldCheck className="w-5 h-5 text-[#ffad52]" />
            </span>
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-extrabold truncate">
                {lang === 'mr'
                  ? 'श्री साई ॲडमिन डॅशबोर्ड (CMS)'
                  : 'Shree Sai Admin Dashboard (CMS)'}
              </h2>
              {user && (
                <p className="text-xs text-[#d6eedd] truncate">{user.email}</p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {user && (
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-xs font-bold transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Admin CMS"
              className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-white/10 hover:bg-white/20 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 bg-[#f7fbf8]">
          {!authReady ? (
            <div className="py-16 text-center text-sm text-slate-600">
              Checking admin session...
            </div>
          ) : !user ? (
            <div className="max-w-md mx-auto my-10 bg-white border border-[#dcece1] rounded-2xl p-8 text-center shadow-xs">
              <div className="w-14 h-14 rounded-2xl bg-[#eef7f0] text-[#196e35] mx-auto flex items-center justify-center mb-4">
                <ShieldCheck className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-extrabold text-[#14532d] mb-2">
                {lang === 'mr' ? 'ॲडमिन लॉगिन आवश्यक' : 'Admin Sign-In Required'}
              </h3>
              <p className="text-sm text-slate-600 mb-6">
                Sign in with your authorized Google admin account to manage live dry fodder stock, owner profile details, and customer enquiries.
              </p>
              {errorNotice && (
                <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-xl px-3 py-2 mb-4">
                  {errorNotice}
                </p>
              )}
              <button
                type="button"
                onClick={handleSignIn}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#196e35] text-white text-sm font-bold hover:bg-[#13572a] transition-colors cursor-pointer"
              >
                <span>Sign in with Google</span>
              </button>
            </div>
          ) : !isAdmin ? (
            <div className="max-w-md mx-auto my-10 bg-white border border-red-200 rounded-2xl p-8 text-center">
              <h3 className="text-lg font-extrabold text-red-800 mb-2">
                Access Restricted
              </h3>
              <p className="text-sm text-slate-600 mb-5">
                Signed in as <span className="font-semibold">{user.email}</span>, which does not have administrator permissions for this website.
              </p>
              <button
                type="button"
                onClick={handleSignOut}
                className="px-4 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 cursor-pointer"
              >
                Switch Google Account
              </button>
            </div>
          ) : (
            <div className="space-y-5">
              {/* Tabs Navigation */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="inline-flex p-1 rounded-xl bg-[#e7f3ea] border border-[#d4e8da]">
                  <button
                    type="button"
                    onClick={() => setActiveTab('stock')}
                    className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                      activeTab === 'stock'
                        ? 'bg-white text-[#14532d] shadow-xs'
                        : 'text-[#1b5e32] hover:text-[#14532d]'
                    }`}
                  >
                    <Package className="w-4 h-4" />
                    <span>Available Stock ({stockItems.length})</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('owner')}
                    className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                      activeTab === 'owner'
                        ? 'bg-white text-[#14532d] shadow-xs'
                        : 'text-[#1b5e32] hover:text-[#14532d]'
                    }`}
                  >
                    <UserCheck className="w-4 h-4" />
                    <span>Owner Profile</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('enquiries')}
                    className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                      activeTab === 'enquiries'
                        ? 'bg-white text-[#14532d] shadow-xs'
                        : 'text-[#1b5e32] hover:text-[#14532d]'
                    }`}
                  >
                    <Inbox className="w-4 h-4" />
                    <span>Enquiries</span>
                  </button>
                </div>

                {activeTab === 'stock' && (
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={handlePublishInitialStock}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#eb7a16] text-white text-xs font-bold hover:bg-[#d96b0c] disabled:opacity-60 transition-colors cursor-pointer"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>
                        {hasFirestoreStock
                          ? 'Sync Latest 10 Items & Images'
                          : 'Publish Initial 10 Items to Firestore'}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowAddForm((prev) => !prev)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#196e35] text-white text-xs font-bold hover:bg-[#13572a] transition-colors cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add New Fodder</span>
                    </button>
                  </div>
                )}
              </div>

              {statusNotice && (
                <div className="rounded-xl bg-[#e6f7ec] border border-[#b4e2c5] px-4 py-3 text-xs font-bold text-[#14532d] flex items-center gap-2">
                  <Check className="w-4 h-4 text-[#196e35]" />
                  <span>{statusNotice}</span>
                </div>
              )}
              {errorNotice && (
                <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-xs font-bold text-red-800">
                  {errorNotice}
                </div>
              )}

              {/* TAB 1: AVAILABLE STOCK MANAGEMENT */}
              {activeTab === 'stock' && (
                <div className="space-y-4">
                  {/* Add New Product Form */}
                  {showAddForm && (
                    <form
                      onSubmit={handleAddNewStockItem}
                      className="bg-white rounded-2xl border border-[#cce3d3] p-5 space-y-4 shadow-xs"
                    >
                      <div className="flex items-center justify-between">
                        <h3 className="text-sm font-extrabold text-[#14532d]">
                          Add New Dry Fodder Product
                        </h3>
                        <button
                          type="button"
                          onClick={() => setShowAddForm(false)}
                          className="text-xs font-bold text-slate-500 hover:text-slate-800 cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1">
                            Name (English) *
                          </label>
                          <input
                            type="text"
                            required
                            maxLength={FIELD_LIMITS.stockName}
                            value={newItem.nameEn}
                            onChange={(e) => setNewItem({ ...newItem, nameEn: e.target.value })}
                            placeholder="e.g. Dry Maize Straw"
                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1">
                            नाव (मराठी) *
                          </label>
                          <input
                            type="text"
                            required
                            maxLength={FIELD_LIMITS.stockName}
                            value={newItem.nameMr}
                            onChange={(e) => setNewItem({ ...newItem, nameMr: e.target.value })}
                            placeholder="उदा. मका कडबा"
                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1">
                            Display Order
                          </label>
                          <input
                            type="number"
                            min={1}
                            max={1000}
                            value={newItem.order}
                            onChange={(e) =>
                              setNewItem({ ...newItem, order: Number(e.target.value) || 1 })
                            }
                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-tabular"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1">
                            Stock Quantity (English)
                          </label>
                          <input
                            type="text"
                            maxLength={FIELD_LIMITS.stockQuantity}
                            value={newItem.quantityEn}
                            onChange={(e) => setNewItem({ ...newItem, quantityEn: e.target.value })}
                            placeholder="e.g. 10 Tonnes"
                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1">
                            उपलब्ध साठा (मराठी)
                          </label>
                          <input
                            type="text"
                            maxLength={FIELD_LIMITS.stockQuantity}
                            value={newItem.quantityMr}
                            onChange={(e) => setNewItem({ ...newItem, quantityMr: e.target.value })}
                            placeholder="उदा. 10 टन"
                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1">
                            Fallback Graphic
                          </label>
                          <select
                            value={newItem.graphicType}
                            onChange={(e) =>
                              setNewItem({
                                ...newItem,
                                graphicType: e.target.value as GraphicType,
                              })
                            }
                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                          >
                            {GRAPHIC_OPTIONS.map((opt) => (
                              <option key={opt.value} value={opt.value}>
                                {opt.label}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1">
                            Packing Size (English)
                          </label>
                          <input
                            type="text"
                            maxLength={FIELD_LIMITS.stockPacking}
                            value={newItem.packingEn}
                            onChange={(e) => setNewItem({ ...newItem, packingEn: e.target.value })}
                            placeholder="e.g. 50 kg Packing"
                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1">
                            पॅकिंग (मराठी)
                          </label>
                          <input
                            type="text"
                            maxLength={FIELD_LIMITS.stockPacking}
                            value={newItem.packingMr}
                            onChange={(e) => setNewItem({ ...newItem, packingMr: e.target.value })}
                            placeholder="उदा. 50 किलो पॅकिंग"
                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1">
                            Product Photo (Upload or URL)
                          </label>
                          <div className="flex items-center gap-2">
                            <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#eef7f0] border border-[#cde3d4] text-xs font-bold text-[#14532d] hover:bg-[#e1f1e5] cursor-pointer whitespace-nowrap">
                              <Upload className="w-3.5 h-3.5" />
                              <span>Upload</span>
                              <input
                                type="file"
                                accept="image/*"
                                className="sr-only"
                                onChange={(e) =>
                                  void handlePhotoUpload(e.target.files?.[0] ?? null, (url) =>
                                    setNewItem((prev) => ({ ...prev, imageUrl: url }))
                                  )
                                }
                              />
                            </label>
                            <input
                              type="text"
                              value={newItem.imageUrl.startsWith('data:') ? 'Uploaded photo ready' : newItem.imageUrl}
                              onChange={(e) => setNewItem({ ...newItem, imageUrl: e.target.value })}
                              placeholder="https://..."
                              className="w-full rounded-lg border border-slate-300 px-2.5 py-2 text-xs"
                            />
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-2">
                        <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={newItem.available}
                            onChange={(e) => setNewItem({ ...newItem, available: e.target.checked })}
                            className="rounded accent-[#196e35]"
                          />
                          <span>Mark as Available</span>
                        </label>
                        <button
                          type="submit"
                          disabled={busy}
                          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#196e35] text-white text-xs font-bold hover:bg-[#13572a] disabled:opacity-60 cursor-pointer"
                        >
                          <Save className="w-4 h-4" />
                          <span>Save New Product</span>
                        </button>
                      </div>
                    </form>
                  )}

                  {/* Existing Stock List */}
                  <div className="space-y-3">
                    {stockItems.map((item) => {
                      const isEditing = editingItem?.id === item.id;
                      const draft = isEditing && editingItem ? editingItem : item;

                      return (
                        <div
                          key={item.id}
                          className="bg-white rounded-2xl border border-[#dcece1] p-4 shadow-2xs"
                        >
                          {isEditing ? (
                            <div className="space-y-4">
                              <div className="flex items-center justify-between">
                                <p className="text-sm font-extrabold text-[#14532d]">
                                  Editing #{item.order}: {item.nameEn}
                                </p>
                                <button
                                  type="button"
                                  onClick={() => setEditingItem(null)}
                                  className="text-xs font-bold text-slate-500 hover:text-slate-800 cursor-pointer"
                                >
                                  Cancel
                                </button>
                              </div>

                              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                                <div>
                                  <label className="block text-xs font-bold text-slate-700 mb-1">
                                    Name (English)
                                  </label>
                                  <input
                                    type="text"
                                    maxLength={FIELD_LIMITS.stockName}
                                    value={draft.nameEn}
                                    onChange={(e) =>
                                      setEditingItem({ ...draft, nameEn: e.target.value })
                                    }
                                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                                  />
                                </div>
                                <div>
                                  <label className="block text-xs font-bold text-slate-700 mb-1">
                                    नाव (मराठी)
                                  </label>
                                  <input
                                    type="text"
                                    maxLength={FIELD_LIMITS.stockName}
                                    value={draft.nameMr}
                                    onChange={(e) =>
                                      setEditingItem({ ...draft, nameMr: e.target.value })
                                    }
                                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                                  />
                                </div>
                                <div>
                                  <label className="block text-xs font-bold text-slate-700 mb-1">
                                    Display Order
                                  </label>
                                  <input
                                    type="number"
                                    min={1}
                                    max={1000}
                                    value={draft.order}
                                    onChange={(e) =>
                                      setEditingItem({
                                        ...draft,
                                        order: Number(e.target.value) || 1,
                                      })
                                    }
                                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-tabular"
                                  />
                                </div>

                                <div>
                                  <label className="block text-xs font-bold text-slate-700 mb-1">
                                    Quantity (English)
                                  </label>
                                  <input
                                    type="text"
                                    maxLength={FIELD_LIMITS.stockQuantity}
                                    value={draft.quantityEn}
                                    onChange={(e) =>
                                      setEditingItem({ ...draft, quantityEn: e.target.value })
                                    }
                                    placeholder="Leave blank if unpopulated"
                                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                                  />
                                </div>
                                <div>
                                  <label className="block text-xs font-bold text-slate-700 mb-1">
                                    उपलब्ध साठा (मराठी)
                                  </label>
                                  <input
                                    type="text"
                                    maxLength={FIELD_LIMITS.stockQuantity}
                                    value={draft.quantityMr}
                                    onChange={(e) =>
                                      setEditingItem({ ...draft, quantityMr: e.target.value })
                                    }
                                    placeholder="उदा. 10 टन"
                                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                                  />
                                </div>
                                <div>
                                  <label className="block text-xs font-bold text-slate-700 mb-1">
                                    Status
                                  </label>
                                  <select
                                    value={draft.available ? 'available' : 'out'}
                                    onChange={(e) =>
                                      setEditingItem({
                                        ...draft,
                                        available: e.target.value === 'available',
                                      })
                                    }
                                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                                  >
                                    <option value="available">Available / उपलब्ध</option>
                                    <option value="out">Out of Stock / स्टॉक संपला</option>
                                  </select>
                                </div>

                                <div>
                                  <label className="block text-xs font-bold text-slate-700 mb-1">
                                    Packing (English)
                                  </label>
                                  <input
                                    type="text"
                                    maxLength={FIELD_LIMITS.stockPacking}
                                    value={draft.packingEn}
                                    onChange={(e) =>
                                      setEditingItem({ ...draft, packingEn: e.target.value })
                                    }
                                    placeholder="e.g. 50 kg Packing"
                                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                                  />
                                </div>
                                <div>
                                  <label className="block text-xs font-bold text-slate-700 mb-1">
                                    पॅकिंग (मराठी)
                                  </label>
                                  <input
                                    type="text"
                                    maxLength={FIELD_LIMITS.stockPacking}
                                    value={draft.packingMr}
                                    onChange={(e) =>
                                      setEditingItem({ ...draft, packingMr: e.target.value })
                                    }
                                    placeholder="उदा. 50 किलो पॅकिंग"
                                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                                  />
                                </div>
                                <div>
                                  <label className="block text-xs font-bold text-slate-700 mb-1">
                                    Replace Product Photo
                                  </label>
                                  <div className="flex items-center gap-2">
                                    <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#eef7f0] border border-[#cde3d4] text-xs font-bold text-[#14532d] hover:bg-[#e1f1e5] cursor-pointer whitespace-nowrap">
                                      <Upload className="w-3.5 h-3.5" />
                                      <span>Upload</span>
                                      <input
                                        type="file"
                                        accept="image/*"
                                        className="sr-only"
                                        onChange={(e) =>
                                          void handlePhotoUpload(
                                            e.target.files?.[0] ?? null,
                                            (url) =>
                                              setEditingItem((prev) =>
                                                prev ? { ...prev, imageUrl: url } : null
                                              )
                                          )
                                        }
                                      />
                                    </label>
                                    <input
                                      type="text"
                                      value={
                                        draft.imageUrl.startsWith('data:')
                                          ? 'Uploaded photo ready'
                                          : draft.imageUrl
                                      }
                                      onChange={(e) =>
                                        setEditingItem({ ...draft, imageUrl: e.target.value })
                                      }
                                      placeholder="https://... or blank"
                                      className="w-full rounded-lg border border-slate-300 px-2.5 py-2 text-xs"
                                    />
                                    {draft.imageUrl && (
                                      <button
                                        type="button"
                                        onClick={() => setEditingItem({ ...draft, imageUrl: '' })}
                                        className="text-xs font-bold text-red-600 hover:text-red-800 whitespace-nowrap cursor-pointer"
                                      >
                                        Clear
                                      </button>
                                    )}
                                  </div>
                                </div>
                              </div>

                              <div className="flex justify-end gap-2">
                                <button
                                  type="button"
                                  disabled={busy}
                                  onClick={() => void handleSaveStockItem(draft)}
                                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#196e35] text-white text-xs font-bold hover:bg-[#13572a] disabled:opacity-60 cursor-pointer"
                                >
                                  <Save className="w-4 h-4" />
                                  <span>Save Changes</span>
                                </button>
                              </div>
                            </div>
                          ) : (
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                              <div className="flex items-center gap-4 min-w-0">
                                <div className="w-20 h-16 rounded-xl overflow-hidden bg-[#f2f7f3] shrink-0 border border-[#e3efe7]">
                                  {isSafeImageUrl(
                                    item.imageUrl.trim() ||
                                      DEFAULT_GRAPHIC_PHOTOS[item.graphicType] ||
                                      ''
                                  ) ? (
                                    <img
                                      src={
                                        item.imageUrl.trim() ||
                                        DEFAULT_GRAPHIC_PHOTOS[item.graphicType]
                                      }
                                      alt={item.nameEn}
                                      className="w-full h-full object-cover"
                                    />
                                  ) : (
                                    <FodderGraphic
                                      type={item.graphicType}
                                      label={item.nameEn}
                                    />
                                  )}
                                </div>
                                <div className="min-w-0">
                                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-0.5">
                                    <span className="font-tabular font-bold text-slate-400">
                                      #{String(item.order).padStart(2, '0')}
                                    </span>
                                    <span>·</span>
                                    <span
                                      className={`font-bold ${
                                        item.available ? 'text-[#196e35]' : 'text-red-600'
                                      }`}
                                    >
                                      {item.available ? 'Available' : 'Out of Stock'}
                                    </span>
                                    {item.isDefaultSeed && (
                                      <>
                                        <span>·</span>
                                        <span className="text-[#eb7a16] font-semibold">
                                          Local Seed (Click Save/Publish)
                                        </span>
                                      </>
                                    )}
                                  </div>
                                  <p className="text-sm font-extrabold text-[#14532d] truncate">
                                    {item.nameMr} / {item.nameEn}
                                  </p>
                                  <p className="text-xs text-slate-600 mt-0.5">
                                    Stock:{' '}
                                    <span className="font-bold text-slate-800">
                                      {item.quantityEn || '(Unpopulated — set in Edit)'}
                                    </span>
                                    {item.packingEn ? ` · ${item.packingEn}` : ''}
                                  </p>
                                </div>
                              </div>

                              <div className="flex flex-wrap items-center gap-2 shrink-0">
                                <button
                                  type="button"
                                  disabled={busy}
                                  onClick={() => void handleToggleAvailability(item)}
                                  className="px-3 py-2 rounded-lg border border-[#d6e8dc] bg-[#f7fbf8] text-xs font-bold text-[#14532d] hover:bg-[#eaf5ee] cursor-pointer whitespace-nowrap"
                                >
                                  {item.available ? 'Mark Out of Stock' : 'Mark Available'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setEditingItem({ ...item })}
                                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#196e35] text-white text-xs font-bold hover:bg-[#13572a] cursor-pointer whitespace-nowrap"
                                >
                                  <Edit3 className="w-3.5 h-3.5" />
                                  <span>Edit</span>
                                </button>
                                {!item.isDefaultSeed &&
                                  (confirmDeleteId === item.id ? (
                                    <div className="inline-flex items-center gap-1">
                                      <button
                                        type="button"
                                        disabled={busy}
                                        onClick={() => void handleDeleteStockItem(item.id)}
                                        className="px-2.5 py-2 rounded-lg bg-red-600 text-white text-xs font-bold hover:bg-red-700 cursor-pointer"
                                      >
                                        Confirm
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => setConfirmDeleteId(null)}
                                        className="px-2 py-2 rounded-lg bg-slate-100 text-slate-700 text-xs font-bold cursor-pointer"
                                      >
                                        Cancel
                                      </button>
                                    </div>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={() => setConfirmDeleteId(item.id)}
                                      aria-label={`Delete ${item.nameEn}`}
                                      className="inline-flex items-center justify-center p-2 rounded-lg text-red-600 hover:bg-red-50 cursor-pointer"
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </button>
                                  ))}
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* TAB 2: OWNER PROFILE EDITOR ("आमच्या कंपनीचे मालक") */}
              {activeTab === 'owner' && (
                <form
                  onSubmit={handleSaveOwnerProfile}
                  className="bg-white rounded-2xl border border-[#dcece1] p-6 space-y-5 shadow-2xs"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="text-base font-extrabold text-[#14532d]">
                        Edit Company Owner Profile (आमच्या कंपनीचे मालक)
                      </h3>
                      <p className="text-xs text-slate-600 mt-1">
                        Upload the owner&apos;s photograph and update full name, company role, and bilingual introduction.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setOwnerDraft({
                          ...DEFAULT_OWNER_PROFILE,
                          photoUrl: ownerDraft.photoUrl,
                        })
                      }
                      className="px-3.5 py-2 rounded-xl border border-[#d6e8dc] bg-[#f7fbf8] text-xs font-bold text-[#14532d] hover:bg-[#eaf5ee] cursor-pointer whitespace-nowrap"
                    >
                      Load Latest Bio Text
                    </button>
                  </div>

                  {/* Owner Photo Upload & Preview */}
                  <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5 p-4 rounded-2xl bg-[#f7fbf8] border border-[#e3efe7]">
                    <div className="w-24 h-24 rounded-2xl overflow-hidden bg-white border border-[#d6e8dc] flex items-center justify-center shrink-0">
                      {isSafeImageUrl(ownerDraft.photoUrl) ? (
                        <img
                          src={ownerDraft.photoUrl}
                          alt="Owner preview"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <UserCheck className="w-9 h-9 text-[#196e35]" />
                      )}
                    </div>
                    <div className="flex-1 w-full space-y-2.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#196e35] text-white text-xs font-bold hover:bg-[#13572a] cursor-pointer">
                          <Upload className="w-3.5 h-3.5" />
                          <span>Upload Owner Photograph</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="sr-only"
                            onChange={(e) =>
                              void handlePhotoUpload(e.target.files?.[0] ?? null, (url) =>
                                setOwnerDraft((prev) => ({ ...prev, photoUrl: url }))
                              )
                            }
                          />
                        </label>
                        {ownerDraft.photoUrl && (
                          <button
                            type="button"
                            onClick={() => setOwnerDraft((prev) => ({ ...prev, photoUrl: '' }))}
                            className="px-3 py-2 rounded-xl border border-red-200 text-red-700 text-xs font-bold hover:bg-red-50 cursor-pointer"
                          >
                            Remove Photo
                          </button>
                        )}
                      </div>
                      <input
                        type="text"
                        value={
                          ownerDraft.photoUrl.startsWith('data:')
                            ? 'Uploaded photo ready to save'
                            : ownerDraft.photoUrl
                        }
                        onChange={(e) =>
                          setOwnerDraft({ ...ownerDraft, photoUrl: e.target.value })
                        }
                        placeholder="Or paste an https:// photo URL"
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Owner Full Name (Marathi)
                      </label>
                      <input
                        type="text"
                        maxLength={FIELD_LIMITS.ownerName}
                        value={ownerDraft.fullNameMr}
                        onChange={(e) =>
                          setOwnerDraft({ ...ownerDraft, fullNameMr: e.target.value })
                        }
                        className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Owner Full Name (English)
                      </label>
                      <input
                        type="text"
                        maxLength={FIELD_LIMITS.ownerName}
                        value={ownerDraft.fullNameEn}
                        onChange={(e) =>
                          setOwnerDraft({ ...ownerDraft, fullNameEn: e.target.value })
                        }
                        className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Role in Company (Marathi)
                      </label>
                      <input
                        type="text"
                        maxLength={FIELD_LIMITS.ownerRole}
                        value={ownerDraft.roleMr}
                        onChange={(e) => setOwnerDraft({ ...ownerDraft, roleMr: e.target.value })}
                        className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Role in Company (English)
                      </label>
                      <input
                        type="text"
                        maxLength={FIELD_LIMITS.ownerRole}
                        value={ownerDraft.roleEn}
                        onChange={(e) => setOwnerDraft({ ...ownerDraft, roleEn: e.target.value })}
                        className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Short Introduction (Marathi)
                      </label>
                      <textarea
                        rows={4}
                        maxLength={FIELD_LIMITS.ownerIntro}
                        value={ownerDraft.introMr}
                        onChange={(e) => setOwnerDraft({ ...ownerDraft, introMr: e.target.value })}
                        className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Short Introduction (English)
                      </label>
                      <textarea
                        rows={4}
                        maxLength={FIELD_LIMITS.ownerIntro}
                        value={ownerDraft.introEn}
                        onChange={(e) => setOwnerDraft({ ...ownerDraft, introEn: e.target.value })}
                        className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Direct Call Phone
                      </label>
                      <input
                        type="text"
                        maxLength={FIELD_LIMITS.phone}
                        value={ownerDraft.phone}
                        onChange={(e) => setOwnerDraft({ ...ownerDraft, phone: e.target.value })}
                        className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm font-tabular"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        WhatsApp Number
                      </label>
                      <input
                        type="text"
                        maxLength={FIELD_LIMITS.phone}
                        value={ownerDraft.whatsapp}
                        onChange={(e) =>
                          setOwnerDraft({ ...ownerDraft, whatsapp: e.target.value })
                        }
                        className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm font-tabular"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Location (Marathi)
                      </label>
                      <input
                        type="text"
                        maxLength={FIELD_LIMITS.ownerLocation}
                        value={ownerDraft.locationMr}
                        onChange={(e) =>
                          setOwnerDraft({ ...ownerDraft, locationMr: e.target.value })
                        }
                        className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Location (English)
                      </label>
                      <input
                        type="text"
                        maxLength={FIELD_LIMITS.ownerLocation}
                        value={ownerDraft.locationEn}
                        onChange={(e) =>
                          setOwnerDraft({ ...ownerDraft, locationEn: e.target.value })
                        }
                        className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end pt-2">
                    <button
                      type="submit"
                      disabled={busy}
                      className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#196e35] text-white text-sm font-bold hover:bg-[#13572a] disabled:opacity-60 cursor-pointer"
                    >
                      <Save className="w-4 h-4" />
                      <span>Save Owner Profile</span>
                    </button>
                  </div>
                </form>
              )}

              {/* TAB 3: CUSTOMER ENQUIRIES INBOX */}
              {activeTab === 'enquiries' && (
                <div className="space-y-3">
                  {enquiriesLoading ? (
                    <div className="bg-white rounded-2xl border border-[#dcece1] p-10 text-center text-sm text-slate-500">
                      Loading customer enquiries...
                    </div>
                  ) : enquiries.length === 0 ? (
                    <div className="bg-white rounded-2xl border border-[#dcece1] p-10 text-center text-sm text-slate-500">
                      No wholesale enquiries submitted yet.
                    </div>
                  ) : (
                    enquiries.map((enq) => (
                      <div
                        key={enq.id}
                        className="bg-white rounded-2xl border border-[#dcece1] p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
                      >
                        <div className="space-y-1.5 min-w-0">
                          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                            <span className="font-bold text-[#14532d]">{enq.product}</span>
                            {enq.quantity && (
                              <>
                                <span>·</span>
                                <span className="font-semibold text-slate-700">{enq.quantity}</span>
                              </>
                            )}
                            {enq.city && (
                              <>
                                <span>·</span>
                                <span>{enq.city}</span>
                              </>
                            )}
                            {enq.createdAtMs && (
                              <>
                                <span>·</span>
                                <span className="font-tabular">
                                  {new Date(enq.createdAtMs).toLocaleDateString()}
                                </span>
                              </>
                            )}
                          </div>
                          <p className="text-base font-extrabold text-slate-900">
                            {enq.customerName}{' '}
                            <span className="font-tabular font-bold text-[#196e35] text-sm ml-1">
                              {enq.phone}
                            </span>
                          </p>
                          {enq.message && (
                            <p className="text-sm text-slate-600 leading-relaxed">{enq.message}</p>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          <a
                            href={buildWhatsAppUrl(
                              enq.phone,
                              `Hello ${enq.customerName}, regarding your enquiry for ${enq.product} from Shree Sai Animal Feed Company.`
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-[#eb7a16] text-white text-xs font-bold hover:bg-[#d96b0c]"
                          >
                            <MessageCircle className="w-3.5 h-3.5" />
                            <span>WhatsApp</span>
                          </a>
                          <a
                            href={buildTelUrl(enq.phone)}
                            className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-[#196e35] text-white text-xs font-bold hover:bg-[#13572a]"
                          >
                            <Phone className="w-3.5 h-3.5" />
                            <span>Call</span>
                          </a>
                          <select
                            aria-label="Enquiry status"
                            value={enq.status}
                            onChange={(e) =>
                              void handleUpdateEnquiryStatus(
                                enq.id,
                                e.target.value as EnquiryStatus
                              )
                            }
                            className="rounded-lg border border-slate-300 px-2.5 py-2 text-xs font-bold text-slate-700"
                          >
                            <option value="new">New</option>
                            <option value="contacted">Contacted</option>
                            <option value="closed">Closed</option>
                          </select>
                          <button
                            type="button"
                            onClick={() => void handleDeleteEnquiry(enq.id)}
                            aria-label="Delete enquiry"
                            className="p-2 rounded-lg text-red-600 hover:bg-red-50 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
