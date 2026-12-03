
import { useEffect, useRef } from "react";

import AdminSidebar from "./AdminSidebar";

function AdminMobileMenu({ open, onClose }) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    }

    if (!open && dialog.open) {
      dialog.close();
    }

    function handleResize() {
      if (window.innerWidth >= 1024) {
        onClose();
      }
    }

    window.addEventListener(
      "resize",
      handleResize
    );

    return () => {
      window.removeEventListener(
        "resize",
        handleResize
      );
    };
  }, [open, onClose]);

  return (
    <dialog
      ref={dialogRef}
      aria-label="Administrator navigation"
      onCancel={onClose}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
      className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none bg-transparent p-0 backdrop:bg-black/50"
    >
      <div className="h-full w-64">

        <AdminSidebar
          mobile
          onNavigate={onClose}
        />

      </div>
    </dialog>
  );
}

export default AdminMobileMenu;
