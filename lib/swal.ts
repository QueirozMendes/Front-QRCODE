import Swal from "sweetalert2"

const swalTheme = {
  confirmButtonColor: "#7c3aed",
  cancelButtonColor: "#94a3b8",
  background: "#ffffff",
  color: "#1e293b",
  customClass: {
    popup: "rounded-xl shadow-2xl",
    title: "text-lg font-semibold",
    confirmButton: "rounded-lg px-6 py-2 font-medium",
    cancelButton: "rounded-lg px-6 py-2 font-medium",
  },
}

export function swalSuccess(title: string, text?: string) {
  return Swal.fire({
    icon: "success",
    title,
    text,
    timer: 2500,
    showConfirmButton: false,
    ...swalTheme,
  })
}

export function swalError(title: string, text?: string) {
  return Swal.fire({
    icon: "error",
    title,
    text,
    confirmButtonText: "OK",
    ...swalTheme,
  })
}

export function swalWarning(title: string, text?: string) {
  return Swal.fire({
    icon: "warning",
    title,
    text,
    confirmButtonText: "OK",
    ...swalTheme,
  })
}

export function swalInfo(title: string, text?: string) {
  return Swal.fire({
    icon: "info",
    title,
    text,
    confirmButtonText: "OK",
    ...swalTheme,
  })
}

export function swalConfirm(title: string, text?: string) {
  return Swal.fire({
    icon: "warning",
    title,
    text,
    showCancelButton: true,
    confirmButtonText: "Sim, confirmar",
    cancelButtonText: "Cancelar",
    reverseButtons: true,
    ...swalTheme,
  })
}

export function swalToast(title: string, icon: "success" | "error" | "warning" | "info" = "success") {
  return Swal.fire({
    toast: true,
    position: "top-end",
    icon,
    title,
    showConfirmButton: false,
    timer: 3000,
    timerProgressBar: true,
    background: "#ffffff",
    color: "#1e293b",
    customClass: {
      popup: "rounded-xl shadow-lg",
    },
  })
}

export { Swal }
