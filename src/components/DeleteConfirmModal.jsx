// src/components/DeleteConfirmModal.jsx — JavaScript / Delete Contact Confirmation Modal / React
import { AlertTriangle, Loader2, X } from 'lucide-react';

export default function DeleteConfirmModal({
  contact,
  isDeleting,
  onCancel,
  onConfirm,
}) {
  if (!contact) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
      <div
        className="fixed inset-0 bg-[#0F172A]/45 backdrop-blur-[1px]"
        onClick={isDeleting ? undefined : onCancel}
        aria-hidden="true"
      />
      <div className="relative z-10 w-full max-w-md rounded-2xl border border-[#E2E8F0] bg-[#FFFFFF] p-6 shadow-xl">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#DC2626]/10 text-[#DC2626]">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-[#0F172A]">Delete Contact?</h2>
              <p className="mt-1 text-sm text-[#64748B]">
                This action will send a <code className="rounded bg-[#F8FAFC] px-1 py-0.5 text-xs">DELETE</code> request and permanently remove this contact record.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onCancel}
            disabled={isDeleting}
            className="rounded-lg p-1 text-[#64748B] hover:bg-[#F8FAFC] hover:text-[#0F172A] disabled:opacity-50"
            aria-label="Close confirmation dialog"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 text-xs">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-[#0F172A]">{contact.fullName}</span>
            <span className="font-mono text-[#64748B]">ID: {contact.id}</span>
          </div>
          <p className="mt-1 text-[#64748B]">{contact.email}</p>
          <p className="text-[#64748B]">{contact.phone}</p>
        </div>

        <div className="mt-5 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            disabled={isDeleting}
            className="rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-4 py-2 text-sm font-medium text-[#0F172A] hover:bg-[#F8FAFC] disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => onConfirm(contact)}
            disabled={isDeleting}
            className="inline-flex items-center gap-2 rounded-lg bg-[#DC2626] px-4 py-2 text-sm font-medium text-white hover:bg-[#B91C1C] disabled:opacity-60"
          >
            {isDeleting && <Loader2 className="h-4 w-4 animate-spin" />}
            Confirm Delete
          </button>
        </div>
      </div>
    </div>
  );
}

