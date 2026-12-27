import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { api } from '../lib/api';
import { QrCode, Download, Plus, Users, RefreshCw } from 'lucide-react';

export const TableView: React.FC = () => {
  const { activeBranchId } = useAuth();
  const { showToast } = useToast();
  const [tables, setTables] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTableQR, setSelectedTableQR] = useState<any>(null);

  // Add Table Modal State
  const [showAddModal, setShowAddModal] = useState(false);
  const [newTableNumber, setNewTableNumber] = useState('');
  const [newTableZone, setNewTableZone] = useState('Indoor');
  const [newTableCapacity, setNewTableCapacity] = useState('4');
  const [saving, setSaving] = useState(false);

  const loadTables = async () => {
    setLoading(true);
    try {
      const data = await api.get('/pos/tables', { branch_id: activeBranchId });
      setTables(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTables();
  }, [activeBranchId]);

  const handleCreateTable = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTableNumber.trim()) {
      showToast('Nomor meja wajib diisi', 'error');
      return;
    }
    setSaving(true);
    try {
      await api.post('/pos/tables', {
        branch_id: activeBranchId,
        table_number: newTableNumber.trim(),
        zone: newTableZone,
        capacity: Number(newTableCapacity) || 4,
      });
      showToast(`Meja ${newTableNumber.trim()} berhasil ditambahkan!`, 'success');
      setShowAddModal(false);
      setNewTableNumber('');
      setNewTableZone('Indoor');
      setNewTableCapacity('4');
      await loadTables();
    } catch (err: any) {
      showToast(err.message || 'Gagal menambahkan meja', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex-1 bg-[#F8FAFC] overflow-y-auto p-4 sm:p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-lg sm:text-xl font-black text-gray-900 tracking-tight">Denah Meja & QR Code Mandiri</h2>
          <p className="text-xs text-gray-500 font-medium mt-0.5">
            Kelola meja aktif dan unduh stiker QR Code meja untuk pemesanan mandiri oleh pelanggan
          </p>
        </div>
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-xs flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Meja</span>
          </button>
          <button
            onClick={loadTables}
            className="p-2 bg-white hover:bg-gray-50 text-gray-700 rounded-xl border border-gray-200 shadow-2xs transition-colors cursor-pointer"
            title="Refresh Meja"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Tables Grid */}
      {tables.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-gray-200 p-10 text-center flex flex-col items-center justify-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600">
            <QrCode className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm font-black text-gray-900">Belum Ada Meja Terdaftar</p>
            <p className="text-xs text-gray-500 mt-1 max-w-sm">
              Tambahkan meja untuk mengaktifkan denah meja kasir dan mencetak stiker QR pemesanan mandiri.
            </p>
          </div>
          <button
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-xs flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Buat Meja Pertama</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 sm:gap-4">
          {tables.map((table) => {
            const isOccupied = table.status === 'occupied' || table.occupied;
            return (
              <div
                key={table.id}
                onClick={() => setSelectedTableQR(table)}
                className={`p-3.5 sm:p-4 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between h-40 shadow-xs hover:scale-[1.02] ${
                  isOccupied
                    ? 'bg-amber-50/50 border-amber-300'
                    : 'bg-white border-gray-200 hover:border-blue-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-black text-sm text-gray-900 truncate">Meja {table.table_number}</span>
                  <span
                    className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                      isOccupied ? 'bg-amber-500' : 'bg-green-500'
                    }`}
                  />
                </div>

                <div className="text-center py-2">
                  <div className="w-12 h-12 mx-auto rounded-xl bg-gray-50 border border-gray-200 flex items-center justify-center text-gray-700">
                    <QrCode className="w-6 h-6 text-blue-600" />
                  </div>
                  <span className="text-[10px] text-gray-400 font-semibold block mt-1 truncate">Zone: {table.zone}</span>
                </div>

                <div className="flex items-center justify-between text-[11px] pt-1 border-t border-gray-100">
                  <span className="text-gray-400 font-medium flex items-center gap-1">
                    <Users className="w-3 h-3" /> {table.capacity} Org
                  </span>
                  <span className={`font-bold ${isOccupied ? 'text-amber-600' : 'text-green-600'}`}>
                    {isOccupied ? 'Terisi' : 'Kosong'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add Table Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in">
          <div className="bg-white rounded-3xl shadow-2xl border border-gray-200 w-full max-w-md overflow-hidden flex flex-col max-h-[90vh]">
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-blue-50/50">
              <h3 className="font-black text-gray-900 text-sm flex items-center gap-2">
                <QrCode className="w-4 h-4 text-blue-600" />
                <span>Tambah Meja Outlet</span>
              </h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-gray-400 hover:text-gray-700 text-sm font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateTable} className="p-6 space-y-4 text-xs font-semibold text-gray-700 overflow-y-auto">
              <div>
                <label className="block text-gray-700 mb-1">Nomor / Nama Meja (Wajib):</label>
                <input
                  type="text"
                  required
                  value={newTableNumber}
                  onChange={(e) => setNewTableNumber(e.target.value)}
                  placeholder="Contoh: 01, A1, VIP-1"
                  className="w-full p-2.5 bg-gray-50 border border-gray-200 focus:border-blue-500 focus:bg-white rounded-xl font-bold text-gray-900 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-700 mb-1">Zona Area:</label>
                  <select
                    value={newTableZone}
                    onChange={(e) => setNewTableZone(e.target.value)}
                    className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-xl font-bold text-gray-900 focus:outline-none cursor-pointer"
                  >
                    <option value="Indoor">Indoor</option>
                    <option value="Outdoor">Outdoor</option>
                    <option value="VIP">VIP</option>
                    <option value="Lantai 2">Lantai 2</option>
                  </select>
                </div>

                <div>
                  <label className="block text-gray-700 mb-1">Kapasitas Kursi:</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={newTableCapacity}
                    onChange={(e) => setNewTableCapacity(e.target.value)}
                    className="w-full p-2.5 bg-gray-50 border border-gray-200 focus:border-blue-500 focus:bg-white rounded-xl font-bold text-gray-900 focus:outline-none"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-gray-100 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl cursor-pointer disabled:opacity-50"
                >
                  {saving ? 'Menyimpan...' : 'Simpan Meja'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* QR Modal Preview */}
      {selectedTableQR && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in">
          <div className="bg-white rounded-2xl shadow-2xl border border-gray-200 w-full max-w-sm overflow-hidden p-6 text-center space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <h3 className="font-black text-gray-900 text-base">QR Stiker Meja {selectedTableQR.table_number}</h3>
              <button
                onClick={() => setSelectedTableQR(null)}
                className="text-gray-400 hover:text-gray-600 text-sm font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="p-4 bg-gray-50 rounded-2xl border border-gray-200">
              <img
                src={selectedTableQR.qr_code_url}
                alt="QR Code Meja"
                className="w-48 h-48 mx-auto bg-white p-2 rounded-xl border border-gray-200 shadow-2xs"
              />
              <p className="text-xs font-bold text-gray-800 mt-3">Scan untuk Pesan Mandiri</p>
              <p className="text-[10px] text-gray-400">Meja {selectedTableQR.table_number} • {selectedTableQR.zone}</p>
            </div>

            <div className="flex space-x-2">
              <button
                onClick={() => window.print()}
                className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-xs flex items-center justify-center space-x-1.5 transition-colors cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Cetak Stiker QR</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
