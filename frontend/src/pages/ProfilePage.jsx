import { useState } from 'react';
import { User, MapPin, Plus, Trash2, Lock } from 'lucide-react';
import api from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function ProfilePage() {
  const { user, updateUser } = useAuth();
  const { showToast } = useToast();

  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  const [showAddressForm, setShowAddressForm] = useState(false);
  const [address, setAddress] = useState({
    label: 'Home',
    fullName: user?.name || '',
    phone: user?.phone || '',
    street: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'United States',
    isDefault: false,
  });

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const payload = { name, phone };
      if (newPassword) {
        payload.currentPassword = currentPassword;
        payload.newPassword = newPassword;
      }
      const { data } = await api.put('/auth/profile', payload);
      updateUser(data.user);
      setCurrentPassword('');
      setNewPassword('');
      showToast('Profile updated successfully.');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/auth/addresses', address);
      updateUser(data.user);
      setShowAddressForm(false);
      setAddress({
        label: 'Home',
        fullName: user?.name || '',
        phone: user?.phone || '',
        street: '',
        city: '',
        state: '',
        postalCode: '',
        country: 'United States',
        isDefault: false,
      });
      showToast('Address saved.');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteAddress = async (addressId) => {
    try {
      const { data } = await api.delete(`/auth/addresses/${addressId}`);
      updateUser(data.user);
      showToast('Address removed.', 'info');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div className="container-page py-10">
      <div className="border-b border-neutral-200 pb-5">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent">Account</p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-ink">Profile &amp; Addresses</h1>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        {/* Profile Form */}
        <form onSubmit={handleSaveProfile} className="card p-6 lg:col-span-6 space-y-5">
          <div className="flex items-center gap-2.5">
            <User className="h-5 w-5 text-accent" />
            <h2 className="text-lg font-bold text-ink">Personal Information</h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label-text">Full Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="input-field"
              />
            </div>
            <div>
              <label className="label-text">Email</label>
              <input
                type="email"
                disabled
                value={user?.email || ''}
                className="input-field bg-neutral-100 text-neutral-500"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="label-text">Phone Number</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+1 (555) 000-0000"
                className="input-field"
              />
            </div>
          </div>

          <div className="border-t border-neutral-100 pt-5 space-y-4">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-neutral-500">
              <Lock className="h-3.5 w-3.5" /> Change Password (Optional)
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label-text">Current Password</label>
                <input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="input-field"
                />
              </div>
              <div>
                <label className="label-text">New Password</label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Min 6 characters"
                  className="input-field"
                />
              </div>
            </div>
          </div>

          <button type="submit" disabled={savingProfile} className="btn-primary">
            {savingProfile ? 'Saving...' : 'Save Changes'}
          </button>
        </form>

        {/* Saved Addresses */}
        <div className="card p-6 lg:col-span-6 space-y-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <MapPin className="h-5 w-5 text-accent" />
              <h2 className="text-lg font-bold text-ink">Saved Addresses</h2>
            </div>
            <button
              type="button"
              onClick={() => setShowAddressForm((v) => !v)}
              className="btn-secondary py-1.5 px-3.5 text-xs"
            >
              <Plus className="h-3.5 w-3.5" /> Add Address
            </button>
          </div>

          {showAddressForm && (
            <form onSubmit={handleAddAddress} className="grid gap-3 rounded-2xl bg-canvas p-4 sm:grid-cols-2">
              <div>
                <label className="label-text">Label</label>
                <input
                  type="text"
                  value={address.label}
                  onChange={(e) => setAddress({ ...address, label: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="label-text">Recipient *</label>
                <input
                  required
                  type="text"
                  value={address.fullName}
                  onChange={(e) => setAddress({ ...address, fullName: e.target.value })}
                  className="input-field"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="label-text">Street *</label>
                <input
                  required
                  type="text"
                  value={address.street}
                  onChange={(e) => setAddress({ ...address, street: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="label-text">City *</label>
                <input
                  required
                  type="text"
                  value={address.city}
                  onChange={(e) => setAddress({ ...address, city: e.target.value })}
                  className="input-field"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="label-text">State *</label>
                  <input
                    required
                    type="text"
                    value={address.state}
                    onChange={(e) => setAddress({ ...address, state: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="label-text">ZIP *</label>
                  <input
                    required
                    type="text"
                    value={address.postalCode}
                    onChange={(e) => setAddress({ ...address, postalCode: e.target.value })}
                    className="input-field"
                  />
                </div>
              </div>
              <div className="sm:col-span-2">
                <label className="label-text">Phone *</label>
                <input
                  required
                  type="tel"
                  value={address.phone}
                  onChange={(e) => setAddress({ ...address, phone: e.target.value })}
                  className="input-field"
                />
              </div>
              <div className="sm:col-span-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddressForm(false)}
                  className="btn-secondary py-2 px-4 text-xs"
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary py-2 px-4 text-xs">
                  Save Address
                </button>
              </div>
            </form>
          )}

          {user?.savedAddresses?.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-neutral-300 p-6 text-center text-sm text-neutral-500">
              No saved addresses yet. Add one for faster checkout.
            </p>
          ) : (
            <div className="space-y-3">
              {user?.savedAddresses?.map((addr) => (
                <div
                  key={addr._id}
                  className="flex items-start justify-between rounded-2xl border border-neutral-200 p-4"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-ink">{addr.label}</span>
                      {addr.isDefault && (
                        <span className="rounded-full bg-accent-soft px-2 py-0.5 text-[10px] font-bold text-accent">
                          Default
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-neutral-600">
                      {addr.fullName} · {addr.phone}
                    </p>
                    <p className="text-xs text-neutral-500">
                      {addr.street}, {addr.city}, {addr.state} {addr.postalCode}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteAddress(addr._id)}
                    className="rounded-full p-1.5 text-neutral-400 hover:bg-rose-50 hover:text-rose-500"
                    aria-label="Delete address"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
