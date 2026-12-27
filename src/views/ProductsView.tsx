import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { api } from '../lib/api';
import { 
  Coffee, 
  Plus, 
  Sparkles, 
  BookOpen, 
  Layers, 
  DollarSign, 
  Check, 
  RefreshCw, 
  Edit2, 
  Trash2, 
  X,
  FileText,
  Percent,
  Upload,
  Link,
  Image as ImageIcon
} from 'lucide-react';

export const ProductsView: React.FC = () => {
  const { activeBranchId } = useAuth();
  const { showToast } = useToast();
  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [ingredients, setIngredients] = useState<any[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [recipe, setRecipe] = useState<any[]>([]);
  const [loadingRecipe, setLoadingRecipe] = useState(false);
  const [loading, setLoading] = useState(true);

  // Modals
  const [showProductModal, setShowProductModal] = useState(false);
  const [showEditProductModal, setShowEditProductModal] = useState(false);

  // Image mode states
  const [createImageMode, setCreateImageMode] = useState<'url' | 'upload'>('upload');
  const [editImageMode, setEditImageMode] = useState<'url' | 'upload'>('upload');
  const fileInputRefCreate = useRef<HTMLInputElement>(null);
  const fileInputRefEdit = useRef<HTMLInputElement>(null);

  // Product Form State (Create)
  const [prodName, setProdName] = useState('');
  const [prodCode, setProdCode] = useState('');
  const [prodCategoryId, setProdCategoryId] = useState('');
  const [prodDescription, setProdDescription] = useState('');
  const [prodImageUrl, setProdImageUrl] = useState('');
  const [prodPrice, setProdPrice] = useState('0');
  const [prodIsRecipeBased, setProdIsRecipeBased] = useState(true);
  const [prodTrackStock, setProdTrackStock] = useState(true);
  const [prodRecipeLines, setProdRecipeLines] = useState<any[]>([
    { ingredient_id: '', quantity: 1 }
  ]);

  // Product Form State (Edit)
  const [editProdId, setEditProdId] = useState('');
  const [editProdName, setEditProdName] = useState('');
  const [editProdCode, setEditProdCode] = useState('');
  const [editProdCategoryId, setEditProdCategoryId] = useState('');
  const [editProdDescription, setEditProdDescription] = useState('');
  const [editProdImageUrl, setEditProdImageUrl] = useState('');
  const [editProdPrice, setEditProdPrice] = useState('0');
  const [editProdIsRecipeBased, setEditProdIsRecipeBased] = useState(true);
  const [editProdTrackStock, setEditProdTrackStock] = useState(true);
  const [editProdRecipeLines, setEditProdRecipeLines] = useState<any[]>([]);

  const handleSelectProduct = async (product: any) => {
    setSelectedProduct(product);
    setLoadingRecipe(true);

    // If product has recipes attached directly from GET /products
    if (product.recipes && Array.isArray(product.recipes) && product.recipes.length > 0) {
      const mapped = product.recipes.map((r: any) => ({
        ...r,
        quantity_required: r.quantity_required !== undefined ? r.quantity_required : r.quantity,
        ingredient_unit: r.ingredient_unit || r.unit || 'unit',
        cost_per_unit: r.cost_per_unit || 0,
      }));
      setRecipe(mapped);
      setLoadingRecipe(false);
    } else {
      // Fallback fetch
      try {
        const res = await api.get(`/products/recipe/${product.id}`);
        const list = res.recipe || [];
        setRecipe(list.map((r: any) => ({
          ...r,
          quantity_required: r.quantity_required !== undefined ? r.quantity_required : r.quantity,
          ingredient_unit: r.ingredient_unit || r.unit || 'unit',
          cost_per_unit: r.cost_per_unit || 0,
        })));
      } catch (e) {
        console.error('Failed to load recipe:', e);
        setRecipe([]);
      } finally {
        setLoadingRecipe(false);
      }
    }
  };

  const loadData = async () => {
    setLoading(true);
    try {
      const [prods, cats, ings] = await Promise.all([
        api.get('/products', { branch_id: activeBranchId }),
        api.get('/products/categories'),
        api.get('/stock/ingredients', { branch_id: activeBranchId }).catch(() => []),
      ]);
      setProducts(prods);
      setCategories(cats);
      setIngredients(ings);
      
      if (cats.length > 0 && !prodCategoryId) {
        setProdCategoryId(cats[0].id);
      }

      if (prods.length > 0) {
        if (!selectedProduct) {
          handleSelectProduct(prods[0]);
        } else {
          const updated = prods.find((p: any) => p.id === selectedProduct.id);
          if (updated) {
            handleSelectProduct(updated);
          } else {
            handleSelectProduct(prods[0]);
          }
        }
      }
    } catch (e) {
      console.error(e);
      showToast('Gagal memuat katalog menu', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [activeBranchId]);

  // Image Upload Handlers
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, isEdit: boolean) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      showToast('Ukuran gambar maksimal 2MB', 'error');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = reader.result as string;
      if (isEdit) {
        setEditProdImageUrl(base64);
      } else {
        setProdImageUrl(base64);
      }
      showToast('Gambar berhasil dimuat!', 'success');
    };
    reader.readAsDataURL(file);
  };

  // Add/Remove Recipe Lines (Create Form)
  const handleAddRecipeLine = () => {
    setProdRecipeLines([...prodRecipeLines, { ingredient_id: '', quantity: 1 }]);
  };

  const handleRemoveRecipeLine = (idx: number) => {
    const updated = [...prodRecipeLines];
    updated.splice(idx, 1);
    setProdRecipeLines(updated);
  };

  const handleRecipeLineChange = (idx: number, field: string, val: any) => {
    const updated = [...prodRecipeLines];
    updated[idx] = { ...updated[idx], [field]: val };
    setProdRecipeLines(updated);
  };

  // Add/Remove Recipe Lines (Edit Form)
  const handleAddEditRecipeLine = () => {
    setEditProdRecipeLines([...editProdRecipeLines, { ingredient_id: '', quantity: 1 }]);
  };

  const handleRemoveEditRecipeLine = (idx: number) => {
    const updated = [...editProdRecipeLines];
    updated.splice(idx, 1);
    setEditProdRecipeLines(updated);
  };

  const handleEditRecipeLineChange = (idx: number, field: string, val: any) => {
    const updated = [...editProdRecipeLines];
    updated[idx] = { ...updated[idx], [field]: val };
    setEditProdRecipeLines(updated);
  };

  // Create Product Submit
  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prodName.trim()) {
      showToast('Nama menu wajib diisi', 'error');
      return;
    }
    const filteredRecipes = prodIsRecipeBased
      ? prodRecipeLines.filter(line => line.ingredient_id && Number(line.quantity) > 0)
      : [];

    try {
      await api.post('/products', {
        name: prodName.trim(),
        code: prodCode.trim() || undefined,
        category_id: prodCategoryId || (categories[0]?.id),
        description: prodDescription.trim(),
        image_url: prodImageUrl.trim() || undefined,
        base_price: Number(prodPrice),
        is_recipe_based: prodIsRecipeBased,
        track_stock: prodTrackStock,
        recipes: filteredRecipes,
      });
      showToast('Menu baru berhasil ditambahkan!', 'success');
      setShowProductModal(false);
      // Reset Form
      setProdName('');
      setProdCode('');
      setProdDescription('');
      setProdImageUrl('');
      setProdPrice('0');
      setProdIsRecipeBased(true);
      setProdTrackStock(true);
      setProdRecipeLines([{ ingredient_id: '', quantity: 1 }]);
      loadData();
    } catch (err: any) {
      showToast(err.message || 'Gagal menambahkan menu baru', 'error');
    }
  };

  // Open Edit Modal
  const openEditProduct = (p: any) => {
    setEditProdId(p.id);
    setEditProdName(p.name || '');
    setEditProdCode(p.code || p.sku || '');
    setEditProdCategoryId(p.category_id || (categories[0]?.id));
    setEditProdDescription(p.description || '');
    setEditProdImageUrl(p.image_url || '');
    setEditProdPrice(String(p.base_price || 0));
    setEditProdIsRecipeBased(p.is_recipe_based !== undefined ? p.is_recipe_based : true);
    setEditProdTrackStock(p.track_stock !== undefined ? p.track_stock : true);

    // If image is a data url, set mode to upload, otherwise url
    if (p.image_url?.startsWith('data:')) {
      setEditImageMode('upload');
    } else {
      setEditImageMode('url');
    }

    // Format recipes from selected product
    const currentRecipes = (p.recipes || []).map((r: any) => ({
      ingredient_id: r.ingredient_id,
      quantity: r.quantity !== undefined ? r.quantity : (r.quantity_required || 1),
    }));
    setEditProdRecipeLines(currentRecipes.length > 0 ? currentRecipes : [{ ingredient_id: '', quantity: 1 }]);
    setShowEditProductModal(true);
  };

  // Edit Product Submit
  const handleEditProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editProdName.trim()) {
      showToast('Nama menu wajib diisi', 'error');
      return;
    }
    const filteredRecipes = editProdIsRecipeBased
      ? editProdRecipeLines.filter(line => line.ingredient_id && Number(line.quantity) > 0)
      : [];

    try {
      await api.put(`/products/${editProdId}`, {
        name: editProdName.trim(),
        code: editProdCode.trim() || undefined,
        category_id: editProdCategoryId,
        description: editProdDescription.trim(),
        image_url: editProdImageUrl.trim() || undefined,
        base_price: Number(editProdPrice),
        is_recipe_based: editProdIsRecipeBased,
        track_stock: editProdTrackStock,
        recipes: filteredRecipes,
      });
      showToast('Informasi menu berhasil diperbarui!', 'success');
      setShowEditProductModal(false);
      loadData();
    } catch (err: any) {
      showToast(err.message || 'Gagal memperbarui menu', 'error');
    }
  };

  // Soft Delete Product
  const handleDeleteProduct = async (p: any, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!window.confirm(`Apakah Anda yakin ingin menghapus menu "${p.name}"? Ini menggunakan soft delete.`)) return;
    try {
      await api.delete(`/products/${p.id}`);
      showToast(`Menu "${p.name}" berhasil dihapus.`, 'success');
      loadData();
    } catch (err: any) {
      showToast(err.message || 'Gagal menghapus menu', 'error');
    }
  };

  return (
    <div className="flex-grow bg-[#F8FAFC] overflow-y-auto p-4 sm:p-6 space-y-6 custom-scrollbar">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-gray-200 pb-5">
        <div>
          <h2 className="text-xl font-black text-gray-900 tracking-tight">Katalog Menu & Resep (Bill of Materials)</h2>
          <p className="text-xs text-gray-500 font-medium mt-0.5">
            Manajemen formula resep bahan baku per menu untuk auto-deduct stok realtime dan kalkulasi HPP otomatis
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              setCreateImageMode('upload');
              setShowProductModal(true);
            }}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 transition-colors shadow-2xs cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Tambah Menu Baru
          </button>
          <button
            onClick={loadData}
            className="p-2 bg-white hover:bg-gray-50 text-gray-700 rounded-xl border border-gray-200 shadow-2xs transition-colors cursor-pointer"
            title="Refresh Data"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Products List (Left, 2 columns) */}
        <div className="lg:col-span-2 bg-white rounded-3xl border border-gray-200 shadow-xs overflow-hidden">
          <div className="p-5 border-b border-gray-100 bg-gray-50/50 flex items-center justify-between">
            <h4 className="font-bold text-gray-900 text-sm">Daftar Menu Aktif ({products.length})</h4>
            <span className="text-[10px] text-blue-700 bg-blue-50 px-2.5 py-0.5 rounded-full font-black border border-blue-100">
              Katalog Restoran
            </span>
          </div>

          <div className="divide-y divide-gray-100 max-h-[580px] overflow-y-auto custom-scrollbar">
            {products.length === 0 ? (
              <div className="py-12 text-center text-gray-400 text-xs font-semibold">
                Belum ada menu produk terdaftar. Klik "Tambah Menu Baru".
              </div>
            ) : (
              products.map((p) => {
                const isSelected = selectedProduct?.id === p.id;
                return (
                  <div
                    key={p.id}
                    onClick={() => handleSelectProduct(p)}
                    className={`p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-gray-50/80 cursor-pointer transition-colors ${
                      isSelected ? 'bg-blue-50/40 border-l-4 border-blue-600' : ''
                    }`}
                  >
                    <div className="flex items-center space-x-3 sm:space-x-3.5 min-w-0">
                      <img
                        src={p.image_url || 'https://images.unsplash.com/photo-1517256064527-09c73fc73e38?w=500&auto=format&fit=crop&q=60'}
                        alt={p.name}
                        className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl object-cover border border-gray-100 shrink-0 shadow-2xs"
                        referrerPolicy="no-referrer"
                      />
                      <div className="min-w-0">
                        <h5 className="font-black text-gray-900 text-xs truncate">{p.name}</h5>
                        <p className="text-[10px] text-gray-400 mt-0.5 font-mono">{p.sku || p.code}</p>
                        <div className="flex flex-wrap items-center gap-1.5 mt-1">
                          <span className="text-[9px] font-black px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 uppercase">
                            {p.category_name}
                          </span>
                          {p.is_recipe_based ? (
                            <span className="text-[9px] font-black px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 uppercase">
                              Resep BOM ({p.recipes?.length || 0})
                            </span>
                          ) : (
                            <span className="text-[9px] font-black px-2 py-0.5 rounded-md bg-amber-50 text-amber-700 uppercase">
                              Stok Produk
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-4 pl-15 sm:pl-0 shrink-0">
                      <div className="text-left sm:text-right tabular-nums">
                        <span className="text-xs font-black text-gray-900 block">
                          Rp {p.base_price.toLocaleString('id-ID')}
                        </span>
                        <span className="text-[10px] font-bold text-gray-400 block mt-0.5">
                          HPP: Rp {(p.cost_price || 0).toLocaleString('id-ID')}
                        </span>
                        <span className="text-[10px] font-bold text-green-600">
                          Margin: {p.base_price > 0 ? Math.round(((p.base_price - (p.cost_price || 0)) / p.base_price) * 100) : 0}%
                        </span>
                      </div>

                      {/* Action buttons */}
                      <div className="flex items-center gap-1">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            openEditProduct(p);
                          }}
                          className="p-2 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
                          title="Edit Menu"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={(e) => handleDeleteProduct(p, e)}
                          className="p-2 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                          title="Hapus Menu"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Recipe / BOM Detail Panel (Right, 1 column) */}
        <div className="bg-white rounded-3xl border border-gray-200 shadow-xs p-6 space-y-5 h-fit">
          <div className="flex items-center space-x-2 border-b border-gray-100 pb-3">
            <BookOpen className="w-4 h-4 text-blue-600" />
            <h4 className="font-bold text-gray-900 text-sm">Resep Bahan Baku (BOM)</h4>
          </div>

          {selectedProduct ? (
            <div className="space-y-4">
              <div className="p-3.5 bg-gray-50 rounded-2xl border border-gray-100">
                <span className="text-[10px] uppercase font-bold text-gray-400">Target Menu</span>
                <h5 className="font-black text-xs text-gray-900 mt-0.5">{selectedProduct.name}</h5>
                <p className="text-[10px] text-gray-500 mt-1 leading-normal font-medium">
                  Setiap 1 porsi menu ini terjual di kasir, stok bahan baku berikut akan otomatis terpotong:
                </p>
              </div>

              {loadingRecipe ? (
                <div className="py-8 text-center text-xs text-gray-400">Memuat rincian resep...</div>
              ) : recipe.length === 0 ? (
                <div className="py-8 text-center text-xs text-gray-400">
                  {selectedProduct.is_recipe_based
                    ? 'Menu ini belum memiliki resep BOM tersimpan. Klik Edit untuk menambah bahan.'
                    : 'Menu ini diatur sebagai produk retail langsung (bukan berbasis resep racikan).'}
                </div>
              ) : (
                <div className="space-y-2 max-h-[350px] overflow-y-auto custom-scrollbar pr-1">
                  {recipe.map((r, idx) => (
                    <div
                      key={idx}
                      className="p-3 bg-[#F8FAFC] rounded-xl border border-gray-200 flex items-center justify-between"
                    >
                      <div>
                        <span className="font-bold text-xs text-slate-800">{r.ingredient_name}</span>
                        <span className="block text-[10px] text-gray-400 font-mono">
                          HPP: Rp {((r.quantity_required || r.quantity || 0) * (r.cost_per_unit || 0)).toLocaleString('id-ID')}
                        </span>
                      </div>
                      <span className="px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 font-black text-xs font-mono">
                        {r.quantity_required || r.quantity} {r.ingredient_unit || r.unit || 'unit'}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              <div className="pt-3 border-t border-gray-100 flex items-center justify-between text-xs font-semibold">
                <span className="font-bold text-gray-500">Estimasi Total HPP:</span>
                <span className="font-black text-gray-900 text-sm">
                  Rp {(selectedProduct.cost_price || 0).toLocaleString('id-ID')}
                </span>
              </div>
            </div>
          ) : (
            <div className="py-12 text-center text-xs text-gray-400">Pilih salah satu menu untuk melihat resep BOM.</div>
          )}
        </div>
      </div>

      {/* ==================== MODAL: TAMBAH MENU BARU ==================== */}
      {showProductModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl animate-in zoom-in-95 duration-150 flex flex-col max-h-[90vh]">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-blue-50/50">
              <h5 className="font-black text-slate-900 text-sm flex items-center gap-1.5">
                <Coffee className="w-5 h-5 text-blue-600" />
                <span>Tambah Menu Produk Baru</span>
              </h5>
              <button onClick={() => setShowProductModal(false)} className="text-slate-400 hover:text-slate-900 font-bold text-sm cursor-pointer">✕</button>
            </div>
            
            <form onSubmit={handleCreateProduct} className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 text-xs font-semibold text-gray-700 custom-scrollbar">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-700 mb-1">Nama Menu (Wajib):</label>
                  <input
                    type="text"
                    required
                    value={prodName}
                    onChange={(e) => setProdName(e.target.value)}
                    placeholder="Contoh: Espresso Macchiato"
                    className="w-full p-2.5 bg-gray-50 border border-gray-200 hover:border-slate-300 focus:border-blue-500 focus:bg-white rounded-xl font-bold text-gray-900 focus:outline-none transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-gray-700 mb-1">Kode / SKU (Opsional):</label>
                  <input
                    type="text"
                    value={prodCode}
                    onChange={(e) => setProdCode(e.target.value)}
                    placeholder="Auto-generated..."
                    className="w-full p-2.5 bg-gray-50 border border-gray-200 hover:border-slate-300 focus:border-blue-500 focus:bg-white rounded-xl font-mono text-gray-900 focus:outline-none transition-colors"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-700 mb-1">Kategori Menu:</label>
                  <select
                    required
                    value={prodCategoryId}
                    onChange={(e) => setProdCategoryId(e.target.value)}
                    className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-xl font-bold text-gray-900 focus:outline-none cursor-pointer"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-gray-700 mb-1">Harga Jual (Rupiah):</label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={prodPrice}
                    onChange={(e) => setProdPrice(e.target.value)}
                    className="w-full p-2.5 bg-gray-50 border border-gray-200 hover:border-slate-300 focus:border-blue-500 focus:bg-white rounded-xl font-bold text-gray-900 focus:outline-none transition-colors"
                  />
                </div>
              </div>

              {/* Gambar Menu: Upload File vs Input URL */}
              <div className="bg-slate-50 border border-slate-200 p-3.5 rounded-2xl space-y-3">
                <div className="flex items-center justify-between">
                  <label className="block text-gray-800 font-bold text-xs">Foto / Gambar Menu:</label>
                  <div className="flex items-center bg-white border border-gray-200 rounded-xl p-0.5">
                    <button
                      type="button"
                      onClick={() => setCreateImageMode('upload')}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all cursor-pointer flex items-center gap-1 ${
                        createImageMode === 'upload' ? 'bg-blue-600 text-white shadow-2xs' : 'text-gray-500 hover:text-gray-900'
                      }`}
                    >
                      <Upload className="w-3 h-3" />
                      Upload File
                    </button>
                    <button
                      type="button"
                      onClick={() => setCreateImageMode('url')}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all cursor-pointer flex items-center gap-1 ${
                        createImageMode === 'url' ? 'bg-blue-600 text-white shadow-2xs' : 'text-gray-500 hover:text-gray-900'
                      }`}
                    >
                      <Link className="w-3 h-3" />
                      Input URL
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  {prodImageUrl ? (
                    <div className="relative w-16 h-16 rounded-2xl overflow-hidden border-2 border-blue-500 shrink-0 shadow-2xs">
                      <img src={prodImageUrl} alt="Preview" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => setProdImageUrl('')}
                        className="absolute top-0 right-0 bg-red-600 text-white p-0.5 rounded-bl-lg hover:bg-red-700 cursor-pointer"
                        title="Hapus Gambar"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ) : (
                    <div className="w-16 h-16 rounded-2xl bg-white border-2 border-dashed border-gray-300 flex flex-col items-center justify-center text-gray-400 shrink-0">
                      <ImageIcon className="w-6 h-6" />
                    </div>
                  )}

                  <div className="flex-1">
                    {createImageMode === 'upload' ? (
                      <div>
                        <input
                          ref={fileInputRefCreate}
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleFileUpload(e, false)}
                          className="hidden"
                        />
                        <button
                          type="button"
                          onClick={() => fileInputRefCreate.current?.click()}
                          className="px-4 py-2 bg-white border border-gray-200 hover:border-blue-500 hover:text-blue-600 rounded-xl text-xs font-bold text-gray-700 flex items-center gap-1.5 transition-all cursor-pointer shadow-2xs"
                        >
                          <Upload className="w-3.5 h-3.5" />
                          Pilih Foto dari Komputer / HP
                        </button>
                        <p className="text-[10px] text-gray-400 mt-1 font-normal">Mendukung JPG, PNG, WebP (Maks. 2MB)</p>
                      </div>
                    ) : (
                      <input
                        type="text"
                        value={prodImageUrl}
                        onChange={(e) => setProdImageUrl(e.target.value)}
                        placeholder="https://images.unsplash.com/..."
                        className="w-full p-2.5 bg-white border border-gray-200 hover:border-slate-300 focus:border-blue-500 rounded-xl text-gray-900 focus:outline-none transition-colors"
                      />
                    )}
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-gray-700 mb-1">Deskripsi Singkat:</label>
                <input
                  type="text"
                  value={prodDescription}
                  onChange={(e) => setProdDescription(e.target.value)}
                  placeholder="Deskripsi cita rasa / penyajian"
                  className="w-full p-2.5 bg-gray-50 border border-gray-200 hover:border-slate-300 focus:border-blue-500 focus:bg-white rounded-xl text-gray-900 focus:outline-none transition-colors"
                />
              </div>

              {/* Toggles */}
              <div className="flex flex-wrap items-center gap-3 sm:gap-6 border-y border-slate-100 py-3.5 font-bold text-slate-700">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={prodIsRecipeBased}
                    onChange={(e) => setProdIsRecipeBased(e.target.checked)}
                    className="rounded text-blue-600 focus:ring-blue-500"
                  />
                  <span>Pakai Resep Bahan Baku (BOM)</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={prodTrackStock}
                    onChange={(e) => setProdTrackStock(e.target.checked)}
                    className="rounded text-blue-600 focus:ring-blue-500"
                  />
                  <span>Pantau Stok & Ketersediaan</span>
                </label>
              </div>

              {/* BOM Recipe Editor */}
              {prodIsRecipeBased && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="block font-black text-slate-800 text-[11px] uppercase tracking-wider">Formula Resep Bahan Baku (BOM)</span>
                    <button
                      type="button"
                      onClick={handleAddRecipeLine}
                      className="px-2.5 py-1 bg-slate-100 hover:bg-blue-50 hover:text-blue-600 text-slate-700 rounded-lg font-bold text-[10px] flex items-center gap-1 transition-all cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Tambah Bahan
                    </button>
                  </div>

                  <div className="space-y-2 max-h-48 overflow-y-auto custom-scrollbar pr-1">
                    {prodRecipeLines.map((line, idx) => (
                      <div key={idx} className="grid grid-cols-12 gap-2 items-center bg-slate-50 border border-slate-200 p-2 rounded-xl">
                        
                        <div className="col-span-7">
                          <select
                            required
                            value={line.ingredient_id}
                            onChange={(e) => handleRecipeLineChange(idx, 'ingredient_id', e.target.value)}
                            className="w-full p-2 bg-white border border-gray-200 rounded-lg font-bold focus:outline-none"
                          >
                            <option value="">-- Pilih Bahan Baku --</option>
                            {ingredients.map((ing) => (
                              <option key={ing.id} value={ing.id}>{ing.name} ({ing.base_unit})</option>
                            ))}
                          </select>
                        </div>

                        <div className="col-span-4 flex items-center gap-1.5">
                          <input
                            type="number"
                            required
                            min="0.01"
                            step="any"
                            value={line.quantity}
                            onChange={(e) => handleRecipeLineChange(idx, 'quantity', Number(e.target.value))}
                            placeholder="Qty"
                            className="w-full p-2 bg-white border border-gray-200 rounded-lg text-center font-bold focus:outline-none"
                          />
                          <span className="text-[10px] text-gray-400 uppercase font-mono">
                            {ingredients.find(i => i.id === line.ingredient_id)?.base_unit || 'unit'}
                          </span>
                        </div>

                        <div className="col-span-1 text-center">
                          {prodRecipeLines.length > 1 && (
                            <button
                              type="button"
                              onClick={() => handleRemoveRecipeLine(idx)}
                              className="p-1.5 text-slate-400 hover:text-red-600 rounded-lg transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>

                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="pt-4 flex justify-end gap-2 border-t border-slate-100 bg-white">
                <button
                  type="button"
                  onClick={() => setShowProductModal(false)}
                  className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl cursor-pointer"
                >
                  Simpan Menu
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================== MODAL: EDIT MENU ==================== */}
      {showEditProductModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl animate-in zoom-in-95 duration-150 flex flex-col max-h-[90vh]">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-blue-50/50">
              <h5 className="font-black text-slate-900 text-sm flex items-center gap-1.5">
                <Edit2 className="w-5 h-5 text-blue-600" />
                <span>Edit Informasi Menu</span>
              </h5>
              <button onClick={() => setShowEditProductModal(false)} className="text-slate-400 hover:text-slate-900 font-bold text-sm cursor-pointer">✕</button>
            </div>
            
            <form onSubmit={handleEditProduct} className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 text-xs font-semibold text-gray-700 custom-scrollbar">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-700 mb-1">Nama Menu (Wajib):</label>
                  <input
                    type="text"
                    required
                    value={editProdName}
                    onChange={(e) => setEditProdName(e.target.value)}
                    className="w-full p-2.5 bg-gray-50 border border-gray-200 hover:border-slate-300 focus:border-blue-500 focus:bg-white rounded-xl font-bold text-gray-900 focus:outline-none transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-gray-700 mb-1">Kode / SKU:</label>
                  <input
                    type="text"
                    disabled
                    value={editProdCode}
                    className="w-full p-2.5 bg-slate-50 border border-gray-200 rounded-xl font-mono text-gray-400 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-700 mb-1">Kategori Menu:</label>
                  <select
                    required
                    value={editProdCategoryId}
                    onChange={(e) => setEditProdCategoryId(e.target.value)}
                    className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-xl font-bold text-gray-900 focus:outline-none cursor-pointer"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-gray-700 mb-1">Harga Jual (Rupiah):</label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={editProdPrice}
                    onChange={(e) => setEditProdPrice(e.target.value)}
                    className="w-full p-2.5 bg-gray-50 border border-gray-200 hover:border-slate-300 focus:border-blue-500 focus:bg-white rounded-xl font-bold text-gray-900 focus:outline-none transition-colors"
                  />
                </div>
              </div>

              {/* Gambar Menu: Upload File vs Input URL */}
              <div className="bg-slate-50 border border-slate-200 p-3.5 rounded-2xl space-y-3">
                <div className="flex items-center justify-between">
                  <label className="block text-gray-800 font-bold text-xs">Foto / Gambar Menu:</label>
                  <div className="flex items-center bg-white border border-gray-200 rounded-xl p-0.5">
                    <button
                      type="button"
                      onClick={() => setEditImageMode('upload')}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all cursor-pointer flex items-center gap-1 ${
                        editImageMode === 'upload' ? 'bg-blue-600 text-white shadow-2xs' : 'text-gray-500 hover:text-gray-900'
                      }`}
                    >
                      <Upload className="w-3 h-3" />
                      Upload File
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditImageMode('url')}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all cursor-pointer flex items-center gap-1 ${
                        editImageMode === 'url' ? 'bg-blue-600 text-white shadow-2xs' : 'text-gray-500 hover:text-gray-900'
                      }`}
                    >
                      <Link className="w-3 h-3" />
                      Input URL
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  {editProdImageUrl ? (
                    <div className="relative w-16 h-16 rounded-2xl overflow-hidden border-2 border-blue-500 shrink-0 shadow-2xs">
                      <img src={editProdImageUrl} alt="Preview" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => setEditProdImageUrl('')}
                        className="absolute top-0 right-0 bg-red-600 text-white p-0.5 rounded-bl-lg hover:bg-red-700 cursor-pointer"
                        title="Hapus Gambar"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ) : (
                    <div className="w-16 h-16 rounded-2xl bg-white border-2 border-dashed border-gray-300 flex flex-col items-center justify-center text-gray-400 shrink-0">
                      <ImageIcon className="w-6 h-6" />
                    </div>
                  )}

                  <div className="flex-1">
                    {editImageMode === 'upload' ? (
                      <div>
                        <input
                          ref={fileInputRefEdit}
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleFileUpload(e, true)}
                          className="hidden"
                        />
                        <button
                          type="button"
                          onClick={() => fileInputRefEdit.current?.click()}
                          className="px-4 py-2 bg-white border border-gray-200 hover:border-blue-500 hover:text-blue-600 rounded-xl text-xs font-bold text-gray-700 flex items-center gap-1.5 transition-all cursor-pointer shadow-2xs"
                        >
                          <Upload className="w-3.5 h-3.5" />
                          Ganti Foto dari Komputer / HP
                        </button>
                        <p className="text-[10px] text-gray-400 mt-1 font-normal">Mendukung JPG, PNG, WebP (Maks. 2MB)</p>
                      </div>
                    ) : (
                      <input
                        type="text"
                        value={editProdImageUrl}
                        onChange={(e) => setEditProdImageUrl(e.target.value)}
                        placeholder="https://images.unsplash.com/..."
                        className="w-full p-2.5 bg-white border border-gray-200 hover:border-slate-300 focus:border-blue-500 rounded-xl text-gray-900 focus:outline-none transition-colors"
                      />
                    )}
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-gray-700 mb-1">Deskripsi Singkat:</label>
                <input
                  type="text"
                  value={editProdDescription}
                  onChange={(e) => setEditProdDescription(e.target.value)}
                  className="w-full p-2.5 bg-gray-50 border border-gray-200 hover:border-slate-300 focus:border-blue-500 focus:bg-white rounded-xl text-gray-900 focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center gap-3 sm:gap-6 border-y border-slate-100 py-3.5 font-bold text-slate-700">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={editProdIsRecipeBased}
                    onChange={(e) => setEditProdIsRecipeBased(e.target.checked)}
                    className="rounded text-blue-600 focus:ring-blue-500"
                  />
                  <span>Pakai Resep Bahan Baku (BOM)</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={editProdTrackStock}
                    onChange={(e) => setEditProdTrackStock(e.target.checked)}
                    className="rounded text-blue-600 focus:ring-blue-500"
                  />
                  <span>Pantau Stok & Ketersediaan</span>
                </label>
              </div>

              {editProdIsRecipeBased && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="block font-black text-slate-800 text-[11px] uppercase tracking-wider">Formula Resep Bahan Baku (BOM)</span>
                    <button
                      type="button"
                      onClick={handleAddEditRecipeLine}
                      className="px-2.5 py-1 bg-slate-100 hover:bg-blue-50 hover:text-blue-600 text-slate-700 rounded-lg font-bold text-[10px] flex items-center gap-1 transition-all cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Tambah Bahan
                    </button>
                  </div>

                  <div className="space-y-2 max-h-48 overflow-y-auto custom-scrollbar pr-1">
                    {editProdRecipeLines.map((line, idx) => (
                      <div key={idx} className="grid grid-cols-12 gap-2 items-center bg-slate-50 border border-slate-200 p-2 rounded-xl">
                        
                        <div className="col-span-7">
                          <select
                            required
                            value={line.ingredient_id}
                            onChange={(e) => handleEditRecipeLineChange(idx, 'ingredient_id', e.target.value)}
                            className="w-full p-2 bg-white border border-gray-200 rounded-lg font-bold focus:outline-none"
                          >
                            <option value="">-- Pilih Bahan Baku --</option>
                            {ingredients.map((ing) => (
                              <option key={ing.id} value={ing.id}>{ing.name} ({ing.base_unit})</option>
                            ))}
                          </select>
                        </div>

                        <div className="col-span-4 flex items-center gap-1.5">
                          <input
                            type="number"
                            required
                            min="0.01"
                            step="any"
                            value={line.quantity}
                            onChange={(e) => handleEditRecipeLineChange(idx, 'quantity', Number(e.target.value))}
                            placeholder="Qty"
                            className="w-full p-2 bg-white border border-gray-200 rounded-lg text-center font-bold focus:outline-none"
                          />
                          <span className="text-[10px] text-gray-400 uppercase font-mono">
                            {ingredients.find(i => i.id === line.ingredient_id)?.base_unit || 'unit'}
                          </span>
                        </div>

                        <div className="col-span-1 text-center">
                          {editProdRecipeLines.length > 1 && (
                            <button
                              type="button"
                              onClick={() => handleRemoveEditRecipeLine(idx)}
                              className="p-1.5 text-slate-400 hover:text-red-600 rounded-lg transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>

                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="pt-4 flex justify-end gap-2 border-t border-slate-100 bg-white">
                <button
                  type="button"
                  onClick={() => setShowEditProductModal(false)}
                  className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl cursor-pointer"
                >
                  Simpan Perubahan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
