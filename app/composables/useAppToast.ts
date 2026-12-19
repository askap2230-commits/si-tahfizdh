// Lightweight toast notification composable | Composable notifikasi toast ringan
import type { ToastItem } from '~/types/serambi'

export function useAppToast() {
  const toasts = useState<ToastItem[]>('serambi-toasts', () => [])

  // Push a temporary toast message | Tambahkan pesan toast sementara
  function showToast(message: string, variant: ToastItem['variant'] = 'default', duration = 2800) {
    const id = Date.now() + Math.floor(Math.random() * 1000)
    toasts.value.push({ id, message, variant })

    if (import.meta.client) {
      window.setTimeout(() => {
        dismissToast(id)
      }, duration)
    }
  }

  // Remove a toast by id | Hapus toast berdasarkan id
  function dismissToast(id: number) {
    toasts.value = toasts.value.filter(t => t.id !== id)
  }

  return {
    toasts,
    showToast,
    dismissToast,
  }
}
