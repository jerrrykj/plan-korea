// Inline "Are you sure?" box with Cancel / Confirm and an optional extra action (e.g. "Export first").
import { SECONDARY_BUTTON } from './formStyles'

interface ConfirmPanelProps {
  message: string
  confirmLabel: string
  cancelLabel: string
  onConfirm: () => void
  onCancel: () => void
  extra?: { label: string; onClick: () => void }
}

export function ConfirmPanel({ message, confirmLabel, cancelLabel, onConfirm, onCancel, extra }: ConfirmPanelProps) {
  return (
    <div role="alertdialog" aria-label={message} className="space-y-2 rounded-xl bg-red-50 p-3">
      <p className="text-sm text-red-900">{message}</p>
      {extra && (
        <button type="button" className={`${SECONDARY_BUTTON} w-full`} onClick={extra.onClick}>
          {extra.label}
        </button>
      )}
      <div className="grid grid-cols-2 gap-2">
        <button type="button" className={SECONDARY_BUTTON} onClick={onCancel}>
          {cancelLabel}
        </button>
        <button type="button" className="min-h-12 rounded-2xl bg-red-600 px-4 font-semibold text-white hover:brightness-110" onClick={onConfirm}>
          {confirmLabel}
        </button>
      </div>
    </div>
  )
}
