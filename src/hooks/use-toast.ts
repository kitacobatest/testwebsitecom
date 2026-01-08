"use client"

import Swal, { SweetAlertIcon } from 'sweetalert2'
import 'sweetalert2/dist/sweetalert2.min.css'

interface ToastProps {
  title?: string
  description?: string
  variant?: 'default' | 'destructive'
}

function toast({ title, description, variant = 'default' }: ToastProps) {
  // Determine icon based on variant and title content
  let icon: SweetAlertIcon = 'success'

  if (variant === 'destructive') {
    icon = 'error'
  } else if (title?.toLowerCase().includes('gagal') || title?.toLowerCase().includes('error')) {
    icon = 'error'
  } else if (title?.toLowerCase().includes('warning') || title?.toLowerCase().includes('peringatan')) {
    icon = 'warning'
  } else if (title?.toLowerCase().includes('info')) {
    icon = 'info'
  }

  const Toast = Swal.mixin({
    toast: true,
    position: 'top-end',
    showConfirmButton: false,
    timer: 3000,
    timerProgressBar: true,
    didOpen: (toast) => {
      toast.onmouseenter = Swal.stopTimer
      toast.onmouseleave = Swal.resumeTimer
    },
    customClass: {
      popup: 'swal2-toast-custom',
      title: 'swal2-toast-title-custom',
    },
  })

  Toast.fire({
    icon,
    title: title || '',
    text: description || '',
  })

  return {
    id: Date.now().toString(),
    dismiss: () => Swal.close(),
    update: () => { },
  }
}

function useToast() {
  return {
    toast,
    dismiss: () => Swal.close(),
    toasts: [],
  }
}

export { useToast, toast }
