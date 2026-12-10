import React, { useState } from 'react';
import { MenuItem } from '../types';
import { UtensilsCrossed, Plus, Search, Edit2, Trash2, X } from 'lucide-react';

interface MenuManagementProps {
  menuItems: MenuItem[];
  onAddMenuItem: (item: Omit<MenuItem, 'id'>) => Promise<MenuItem>;
  onUpdateMenuItem: (itemId: string, updates: Partial<Omit<MenuItem, 'id'>>) => Promise<MenuItem>;
  onDeleteMenuItem: (itemId: string) => Promise<void>;
}

interface MenuFormState {
  name: string;
  price: string;
  costPrice: string;
  commission: string;
  category: string;
  description: string;
  contentsText: string;
  stock: string;
}

const EMPTY_FORM: MenuFormState = {
  name: '',
  price: '',
  costPrice: '0',
  commission: '500',
  category: 'food',
  description: '',
  contentsText: '',
  stock: '0',
};

const CATEGORIES = [
  { value: 'food', label: 'Food' },
  { value: 'stress-relief', label: 'Stress Relief' },
  { value: 'beverage', label: 'Beverage' },
  { value: 'snack', label: 'Snack' },
  { value: 'other', label: 'Other' },
];

export const MenuManagement: React.FC<MenuManagementProps> = ({
  menuItems,
  onAddMenuItem,
  onUpdateMenuItem,
  onDeleteMenuItem,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [showFormModal, setShowFormModal] = useState(false);
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [deletingItem, setDeletingItem] = useState<MenuItem | null>(null);
  const [formState, setFormState] = useState<MenuFormState>(EMPTY_FORM);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [commissionEdits, setCommissionEdits] = useState<Record<string, string>>({});
  const [savingCommissionId, setSavingCommissionId] = useState<string | null>(null);

  const filteredItems = menuItems.filter(item =>
    item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const openAddModal = () => {
    setEditingItem(null);
    setFormState(EMPTY_FORM);
    setShowFormModal(true);
  };

  const openEditModal = (item: MenuItem) => {
    setEditingItem(item);
    setFormState({
      name: item.name,
      price: item.price.toString(),
      costPrice: item.costPrice.toString(),
      commission: (item.commission ?? 500).toString(),
      category: item.category,
      description: item.description || '',
      contentsText: item.contents.join(', '),
      stock: item.stock.toString(),
    });
    setShowFormModal(true);
  };

  const closeFormModal = () => {
    if (isSubmitting) return;
    setShowFormModal(false);
    setEditingItem(null);
    setFormState(EMPTY_FORM);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = formState.name.trim();
    const price = parseFloat(formState.price);
    const costPrice = parseFloat(formState.costPrice || '0');
    const commission = parseFloat(formState.commission || '0');
    const stock = parseInt(formState.stock || '0', 10);

    if (!trimmedName) {
      alert('Nama menu wajib diisi.');
      return;
    }
    if (isNaN(price) || price < 0) {
      alert('Masukkan harga jual yang valid.');
      return;
    }
    if (isNaN(costPrice) || costPrice < 0) {
      alert('Masukkan harga modal yang valid.');
      return;
    }
    if (isNaN(commission) || commission < 0) {
      alert('Masukkan komisi yang valid.');
      return;
    }
    if (isNaN(stock) || stock < 0) {
      alert('Masukkan jumlah stok yang valid.');
      return;
    }

    const contents = formState.contentsText
      .split(',')
      .map(s => s.trim())
      .filter(Boolean);

    const payload: Omit<MenuItem, 'id'> = {
      name: trimmedName,
      price,
      costPrice,
      commission,
      category: formState.category.trim() || 'food',
      description: formState.description.trim(),
      contents,
      stock,
    };

    try {
      setIsSubmitting(true);
      if (editingItem) {
        await onUpdateMenuItem(editingItem.id, payload);
      } else {
        await onAddMenuItem(payload);
      }
      setShowFormModal(false);
      setEditingItem(null);
      setFormState(EMPTY_FORM);
    } catch (error) {
      console.error('Error saving menu item:', error);
      alert(error instanceof Error ? error.message : 'Gagal menyimpan menu. Silakan coba lagi.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const getCommissionDraft = (item: MenuItem) =>
    commissionEdits[item.id] ?? (item.commission ?? 500).toString();

  const handleSaveCommission = async (item: MenuItem) => {
    const commission = parseFloat(getCommissionDraft(item) || '0');
    if (isNaN(commission) || commission < 0) {
      alert('Masukkan komisi yang valid.');
      return;
    }
    if (commission === (item.commission ?? 500)) {
      setCommissionEdits(prev => {
        const next = { ...prev };
        delete next[item.id];
        return next;
      });
      return;
    }

    try {
      setSavingCommissionId(item.id);
      await onUpdateMenuItem(item.id, { commission });
      setCommissionEdits(prev => {
        const next = { ...prev };
        delete next[item.id];
        return next;
      });
    } catch (error) {
      console.error('Error updating commission:', error);
      alert(error instanceof Error ? error.message : 'Gagal menyimpan komisi. Silakan coba lagi.');
    } finally {
      setSavingCommissionId(null);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deletingItem || isSubmitting) return;
    try {
      setIsSubmitting(true);
      await onDeleteMenuItem(deletingItem.id);
      setDeletingItem(null);
    } catch (error) {
      console.error('Error deleting menu item:', error);
      alert('Gagal menghapus menu. Silakan coba lagi.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-white rounded-xl border border-gold-200 shadow-sm p-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
        <h2 className="text-xl font-bold text-gold-900 flex items-center gap-2">
          <UtensilsCrossed className="w-6 h-6 text-gold-600" />
          Menu Management
        </h2>
        <div className="flex flex-col sm:flex-row w-full md:w-auto gap-3">
          <div className="relative flex-grow sm:w-64">
            <Search className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gold-600" />
            <input
              type="text"
              placeholder="Search menu..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-lg border border-gold-200 bg-white focus:border-gold-400 focus:ring-2 focus:ring-gold-300/40 focus:outline-none text-gold-900 placeholder-gray-400"
            />
          </div>
          <button
            onClick={openAddModal}
            className="bg-gold-300 hover:bg-gold-400 border border-gold-400/60 text-gold-900 font-semibold px-4 py-2 rounded-lg flex items-center justify-center gap-2 whitespace-nowrap shadow-sm transition-colors"
          >
            <Plus className="w-4 h-4" />
            Tambah Menu
          </button>
        </div>
      </div>

      {/* Menu Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredItems.map((item) => (
          <div
            key={item.id}
            className="bg-white rounded-xl shadow-sm p-6 border border-gold-200 hover:border-gold-300 transition-colors flex flex-col justify-between"
          >
            <div>
              <div className="flex justify-between items-start gap-2 mb-3">
                <div>
                  <h3 className="font-bold text-lg text-gold-900">{item.name}</h3>
                  <span className="inline-block mt-1 px-2.5 py-0.5 text-xs font-medium rounded-full bg-gold-100 border border-gold-200 text-gold-700 capitalize">
                    {item.category}
                  </span>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-medium border whitespace-nowrap ${
                  item.stock > 10 ? 'bg-gold-100 text-gold-700 border-gold-200' :
                  item.stock > 5 ? 'bg-gold-50 text-gold-600 border-gold-300' :
                  'bg-rose-50 text-rose-700 border-rose-200'
                }`}>
                  Stock: {item.stock}
                </span>
              </div>

              {item.description && (
                <p className="text-sm text-gray-600 mb-2">{item.description}</p>
              )}

              {item.contents.length > 0 && (
                <p className="text-xs text-gold-700 mb-4">
                  Isi Paket: {item.contents.join(', ')}
                </p>
              )}
            </div>

            <div className="pt-4 border-t border-gold-100 mt-2">
              <div className="grid grid-cols-2 gap-2 mb-3">
                <div>
                  <p className="text-xs text-gray-500">Harga Jual</p>
                  <p className="text-base font-bold text-gold-600">
                    Rp {item.price.toLocaleString()}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Harga Modal</p>
                  <p className="text-sm font-medium text-gray-700">
                    Rp {item.costPrice.toLocaleString()}
                  </p>
                </div>
              </div>

              <div className="mb-4 p-3 rounded-lg bg-gold-50 border border-gold-200">
                <label className="block text-xs font-medium text-gold-800 mb-1">
                  Komisi / item (Rp)
                </label>
                <div className="flex gap-2">
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={getCommissionDraft(item)}
                    onChange={(e) =>
                      setCommissionEdits(prev => ({ ...prev, [item.id]: e.target.value }))
                    }
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleSaveCommission(item);
                      }
                    }}
                    className="flex-1 min-w-0 px-2 py-1.5 rounded-lg border border-gold-200 bg-white focus:border-gold-400 focus:ring-2 focus:ring-gold-300/40 focus:outline-none text-gold-900 text-sm"
                    disabled={savingCommissionId === item.id}
                  />
                  <button
                    type="button"
                    onClick={() => handleSaveCommission(item)}
                    disabled={
                      savingCommissionId === item.id ||
                      getCommissionDraft(item) === (item.commission ?? 500).toString()
                    }
                    className="px-3 py-1.5 rounded-lg bg-gold-300 hover:bg-gold-400 border border-gold-400/60 text-gold-900 text-xs font-semibold disabled:bg-gray-100 disabled:text-gray-400 disabled:border-gray-200 whitespace-nowrap"
                  >
                    {savingCommissionId === item.id ? '...' : 'Simpan'}
                  </button>
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => openEditModal(item)}
                  className="flex-1 flex items-center justify-center gap-1.5 bg-gold-100 hover:bg-gold-200 border border-gold-200 text-gold-800 font-medium px-3 py-2 rounded-lg transition-colors text-sm"
                >
                  <Edit2 className="w-4 h-4" />
                  Edit
                </button>
                <button
                  onClick={() => setDeletingItem(item)}
                  className="flex-1 flex items-center justify-center gap-1.5 bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 font-medium px-3 py-2 rounded-lg transition-colors text-sm"
                >
                  <Trash2 className="w-4 h-4" />
                  Hapus
                </button>
              </div>
            </div>
          </div>
        ))}

        {filteredItems.length === 0 && (
          <div className="col-span-full text-center py-10 text-gray-500">
            Tidak ada menu yang sesuai dengan pencarian.
          </div>
        )}
      </div>

      {/* Add / Edit Modal */}
      {showFormModal && (
        <div className="fixed inset-0 bg-gold-900/20 backdrop-blur-[2px] flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl border border-gold-200 shadow-xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-5">
              <h3 className="text-lg font-bold text-gold-900">
                {editingItem ? 'Edit Menu' : 'Tambah Menu Baru'}
              </h3>
              <button
                onClick={closeFormModal}
                className="p-1 text-gray-400 hover:text-gold-700 rounded-lg"
                disabled={isSubmitting}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Nama Menu
                </label>
                <input
                  type="text"
                  value={formState.name}
                  onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                  placeholder="Contoh: Harley Package"
                  className="w-full px-3 py-2 rounded-lg border border-gold-200 focus:border-gold-400 focus:ring-2 focus:ring-gold-300/40 focus:outline-none text-gold-900"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Harga Jual (Rp)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={formState.price}
                    onChange={(e) => setFormState({ ...formState, price: e.target.value })}
                    placeholder="30000"
                    className="w-full px-3 py-2 rounded-lg border border-gold-200 focus:border-gold-400 focus:ring-2 focus:ring-gold-300/40 focus:outline-none text-gold-900"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Harga Modal (Rp)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={formState.costPrice}
                    onChange={(e) => setFormState({ ...formState, costPrice: e.target.value })}
                    placeholder="15000"
                    className="w-full px-3 py-2 rounded-lg border border-gold-200 focus:border-gold-400 focus:ring-2 focus:ring-gold-300/40 focus:outline-none text-gold-900"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Komisi / Item (Rp)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={formState.commission}
                    onChange={(e) => setFormState({ ...formState, commission: e.target.value })}
                    placeholder="500"
                    className="w-full px-3 py-2 rounded-lg border border-gold-200 focus:border-gold-400 focus:ring-2 focus:ring-gold-300/40 focus:outline-none text-gold-900"
                    required
                  />
                  <p className="text-xs text-gray-500 mt-1">Dibayar ke pelayan per item terjual.</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Kategori
                  </label>
                  <select
                    value={formState.category}
                    onChange={(e) => setFormState({ ...formState, category: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-gold-200 bg-white focus:border-gold-400 focus:ring-2 focus:ring-gold-300/40 focus:outline-none text-gold-900"
                  >
                    {CATEGORIES.map(cat => (
                      <option key={cat.value} value={cat.value}>
                        {cat.label}
                      </option>
                    ))}
                    {!CATEGORIES.some(c => c.value === formState.category) && formState.category && (
                      <option value={formState.category}>{formState.category}</option>
                    )}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Stok
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={formState.stock}
                    onChange={(e) => setFormState({ ...formState, stock: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-gold-200 focus:border-gold-400 focus:ring-2 focus:ring-gold-300/40 focus:outline-none text-gold-900"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Deskripsi
                </label>
                <textarea
                  value={formState.description}
                  onChange={(e) => setFormState({ ...formState, description: e.target.value })}
                  placeholder="Deskripsi singkat menu..."
                  rows={2}
                  className="w-full px-3 py-2 rounded-lg border border-gold-200 focus:border-gold-400 focus:ring-2 focus:ring-gold-300/40 focus:outline-none text-gold-900"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Isi Paket (pisahkan dengan koma)
                </label>
                <input
                  type="text"
                  value={formState.contentsText}
                  onChange={(e) => setFormState({ ...formState, contentsText: e.target.value })}
                  placeholder="Contoh: 5 Beyond Burger, 5 Mocktail"
                  className="w-full px-3 py-2 rounded-lg border border-gold-200 focus:border-gold-400 focus:ring-2 focus:ring-gold-300/40 focus:outline-none text-gold-900"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={closeFormModal}
                  className="px-4 py-2 border border-gold-200 rounded-lg text-gray-700 hover:bg-gold-50 transition-colors"
                  disabled={isSubmitting}
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-gold-300 hover:bg-gold-400 border border-gold-400/60 text-gold-900 font-semibold rounded-lg disabled:bg-gray-100 disabled:text-gray-400 disabled:border-gray-200 transition-colors shadow-sm"
                  disabled={isSubmitting}
                >
                  {isSubmitting
                    ? 'Menyimpan...'
                    : editingItem
                      ? 'Simpan Perubahan'
                      : 'Tambah Menu'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deletingItem && (
        <div className="fixed inset-0 bg-gold-900/20 backdrop-blur-[2px] flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl border border-gold-200 shadow-xl p-6 max-w-md w-full">
            <h3 className="text-lg font-bold text-gold-900 mb-3">Konfirmasi Hapus Menu</h3>
            <p className="text-gray-600 text-sm mb-2">
              Apakah Anda yakin ingin menghapus menu <span className="font-semibold text-gold-900">{deletingItem.name}</span>?
            </p>
            <p className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-lg p-3 mb-5">
              Catatan: Menghapus menu ini juga akan menghapus item penjualan terkait di database secara permanen.
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setDeletingItem(null)}
                className="px-4 py-2 border border-gold-200 rounded-lg hover:bg-gold-50 transition-colors"
                disabled={isSubmitting}
              >
                Batal
              </button>
              <button
                onClick={handleDeleteConfirm}
                className="px-4 py-2 bg-rose-50 border border-rose-200 text-rose-700 font-semibold rounded-lg hover:bg-rose-100 disabled:opacity-50 transition-colors"
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Menghapus...' : 'Hapus Menu'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
