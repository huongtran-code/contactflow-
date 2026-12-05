// src/pages/ContactsPage.jsx — JavaScript / Contact Management CRUD Page / React
import { useMemo, useState } from 'react';
import {
  AlertCircle,
  Pencil,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  Trash2,
  Users,
} from 'lucide-react';
import ContactFormModal from '../components/ContactFormModal';
import DeleteConfirmModal from '../components/DeleteConfirmModal';

export default function ContactsPage({
  contacts,
  mode,
  isLoading,
  isMutating,
  error,
  onRefresh,
  onCreate,
  onUpdate,
  onDelete,
  onResetDemo,
  onNotify,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingContact, setEditingContact] = useState(null);
  const [formSubmitError, setFormSubmitError] = useState(null);
  const [deletingContact, setDeletingContact] = useState(null);

  const filteredContacts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return contacts;
    return contacts.filter((item) => {
      const name = String(item.fullName || '').toLowerCase();
      const email = String(item.email || '').toLowerCase();
      const phone = String(item.phone || '').toLowerCase();
      return name.includes(q) || email.includes(q) || phone.includes(q);
    });
  }, [contacts, searchQuery]);

  function openCreateModal() {
    setEditingContact(null);
    setFormSubmitError(null);
    setIsFormOpen(true);
  }

  function openEditModal(contact) {
    setEditingContact(contact);
    setFormSubmitError(null);
    setIsFormOpen(true);
  }

  async function handleFormSubmit(payload) {
    setFormSubmitError(null);
    try {
      if (editingContact) {
        await onUpdate(editingContact.id, payload);
        onNotify({
          type: 'success',
          title: 'Contact Updated',
          message: `Updated "${payload.fullName}" (ID #${editingContact.id}).`,
        });
      } else {
        const res = await onCreate(payload);
        onNotify({
          type: 'success',
          title: 'Contact Created',
          message: `Added "${payload.fullName}"${res?.contact?.id ? ` (ID #${res.contact.id})` : ''}.`,
        });
      }
      setIsFormOpen(false);
      setEditingContact(null);
    } catch (err) {
      const message = err?.userMessage || 'Unable to save contact.';
      setFormSubmitError(message);
      onNotify({
        type: 'error',
        title: editingContact ? 'Update Failed' : 'Creation Failed',
        message,
      });
    }
  }

  async function handleConfirmDelete(contact) {
    try {
      await onDelete(contact.id);
      setDeletingContact(null);
      onNotify({
        type: 'success',
        title: 'Contact Deleted',
        message: `Removed "${contact.fullName}" (ID #${contact.id}).`,
      });
    } catch (err) {
      const message = err?.userMessage || 'Unable to delete contact.';
      setDeletingContact(null);
      onNotify({
        type: 'error',
        title: 'Delete Failed',
        message,
      });
    }
  }

  async function handleResetDemo() {
    await onResetDemo();
    onNotify({
      type: 'success',
      title: 'Demo Dataset Restored',
      message: 'Reloaded initial sample contacts in Demo Mode.',
    });
  }

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-4 shadow-2xs md:flex-row md:items-center md:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by full name, email, or phone..."
            aria-label="Search contacts"
            className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] py-2 pl-9 pr-3.5 text-sm text-[#0F172A] placeholder:text-[#64748B] focus:border-[#2563EB] focus:bg-[#FFFFFF] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {mode === 'demo' && (
            <button
              type="button"
              onClick={handleResetDemo}
              disabled={isLoading || isMutating}
              title="Demo Mode Only: Restore initial sample contacts"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-3 py-2 text-xs font-medium text-[#64748B] hover:bg-[#F8FAFC] hover:text-[#0F172A] disabled:opacity-50"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Demo Data
            </button>
          )}

          <button
            type="button"
            onClick={onRefresh}
            disabled={isLoading}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-3.5 py-2 text-sm font-medium text-[#0F172A] hover:bg-[#F8FAFC] disabled:opacity-50"
          >
            <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
            Refresh
          </button>

          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-medium text-white hover:bg-[#1D4ED8] shadow-2xs"
          >
            <Plus className="h-4 w-4" />
            Add Contact
          </button>
        </div>
      </div>

      {/* Contacts Table Card */}
      <div className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] shadow-2xs">
        <div className="flex items-center justify-between border-b border-[#E2E8F0] px-5 py-3.5">
          <p className="text-xs font-medium text-[#64748B]">
            Showing <span className="font-semibold text-[#0F172A]">{filteredContacts.length}</span> of{' '}
            <span className="font-semibold text-[#0F172A]">{contacts.length}</span> contacts
            {mode === 'demo' && (
              <span className="ml-2 rounded bg-amber-100 px-1.5 py-0.5 text-[11px] font-semibold text-amber-800">
                DEMO DATA
              </span>
            )}
          </p>
        </div>

        {/* Loading State */}
        {isLoading ? (
          <div className="p-6 space-y-3" aria-busy="true">
            {[1, 2, 3, 4].map((row) => (
              <div key={row} className="grid grid-cols-6 gap-4">
                <div className="h-5 animate-pulse rounded bg-[#F1F5F9]" />
                <div className="h-5 animate-pulse rounded bg-[#F1F5F9]" />
                <div className="h-5 animate-pulse rounded bg-[#F1F5F9]" />
                <div className="h-5 animate-pulse rounded bg-[#F1F5F9]" />
                <div className="h-5 animate-pulse rounded bg-[#F1F5F9]" />
                <div className="h-5 animate-pulse rounded bg-[#F1F5F9]" />
              </div>
            ))}
          </div>
        ) : error ? (
          /* Error State */
          <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#DC2626]/10 text-[#DC2626]">
              <AlertCircle className="h-6 w-6" />
            </div>
            <h3 className="mt-4 text-base font-semibold text-[#0F172A]">Failed to Load Contacts</h3>
            <p className="mt-1.5 max-w-lg text-sm text-[#64748B]">{error.userMessage}</p>
            <div className="mt-5 flex items-center gap-2.5">
              <button
                type="button"
                onClick={onRefresh}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-medium text-white hover:bg-[#1D4ED8]"
              >
                <RefreshCw className="h-4 w-4" />
                Retry Request
              </button>
            </div>
          </div>
        ) : filteredContacts.length === 0 ? (
          /* Empty State */
          <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#F1F5F9] text-[#64748B]">
              <Users className="h-6 w-6" />
            </div>
            <h3 className="mt-4 text-base font-semibold text-[#0F172A]">
              {searchQuery.trim() ? 'No matching contacts' : 'No contacts found'}
            </h3>
            <p className="mt-1 max-w-md text-sm text-[#64748B]">
              {searchQuery.trim()
                ? `No records matched "${searchQuery}". Try adjusting your search keywords.`
                : 'Your contact directory is empty. Create a new contact to populate the list.'}
            </p>
            {searchQuery.trim() ? (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="mt-4 rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-4 py-2 text-sm font-medium text-[#0F172A] hover:bg-[#F8FAFC]"
              >
                Clear Search
              </button>
            ) : (
              <button
                type="button"
                onClick={openCreateModal}
                className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-medium text-white hover:bg-[#1D4ED8]"
              >
                <Plus className="h-4 w-4" />
                Add First Contact
              </button>
            )}
          </div>
        ) : (
          /* Data Table */
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead>
                <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold uppercase tracking-wide text-[#64748B]">
                  <th className="px-5 py-3.5 w-20">ID</th>
                  <th className="px-5 py-3.5">Full Name</th>
                  <th className="px-5 py-3.5">Email</th>
                  <th className="px-5 py-3.5">Phone</th>
                  <th className="px-5 py-3.5">Message</th>
                  <th className="px-5 py-3.5 text-right w-32">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {filteredContacts.map((contact) => (
                  <tr
                    key={contact.id}
                    className="transition-colors hover:bg-[#F8FAFC]/80"
                  >
                    <td className="px-5 py-3.5 font-mono text-xs text-[#64748B]">
                      #{contact.id}
                    </td>
                    <td className="px-5 py-3.5 font-medium text-[#0F172A]">
                      {contact.fullName}
                    </td>
                    <td className="px-5 py-3.5 text-[#0F172A]">
                      {contact.email}
                    </td>
                    <td className="px-5 py-3.5 whitespace-nowrap text-[#64748B]">
                      {contact.phone}
                    </td>
                    <td className="px-5 py-3.5 max-w-xs">
                      <p className="truncate text-[#64748B]" title={contact.message || ''}>
                        {contact.message || <span className="italic opacity-60">—</span>}
                      </p>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditModal(contact)}
                          className="inline-flex items-center gap-1 rounded-md border border-[#E2E8F0] bg-[#FFFFFF] px-2.5 py-1.5 text-xs font-medium text-[#0F172A] hover:border-[#2563EB]/40 hover:text-[#2563EB]"
                          aria-label={`Edit ${contact.fullName}`}
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingContact(contact)}
                          className="inline-flex items-center gap-1 rounded-md border border-[#E2E8F0] bg-[#FFFFFF] px-2.5 py-1.5 text-xs font-medium text-[#DC2626] hover:border-[#DC2626]/40 hover:bg-[#DC2626]/5"
                          aria-label={`Delete ${contact.fullName}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create / Edit Modal */}
      <ContactFormModal
        isOpen={isFormOpen}
        modeLabel={mode === 'demo' ? 'DEMO MODE (Mock API)' : 'REAL API'}
        editingContact={editingContact}
        isSubmitting={isMutating}
        submitError={formSubmitError}
        onClose={() => {
          setIsFormOpen(false);
          setEditingContact(null);
          setFormSubmitError(null);
        }}
        onSubmit={handleFormSubmit}
      />

      {/* Delete Confirmation Modal */}
      <DeleteConfirmModal
        contact={deletingContact}
        isDeleting={isMutating}
        onCancel={() => setDeletingContact(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}

