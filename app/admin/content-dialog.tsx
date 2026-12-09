"use client";

import { useId, useRef, type ReactNode } from "react";
import { Pencil, Plus, Trash2, X } from "lucide-react";

const controls = {
  add: { icon: Plus, label: "नयाँ सामग्री थप्नुहोस्" },
  edit: { icon: Pencil, label: "सम्पादन गर्नुहोस्" },
  delete: { icon: Trash2, label: "हटाउनुहोस्" },
};

export default function ContentDialog({
  mode,
  title,
  children,
}: {
  mode: keyof typeof controls;
  title?: string;
  children: ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const heading = useId();
  const { icon: Icon, label } = controls[mode];
  const name = title ? label + ": " + title : label;

  return (
    <>
      <button
        type="button"
        className={"action-control " + mode}
        title={name}
        aria-label={name}
        aria-haspopup="dialog"
        onClick={() => {
          dialog.current?.showModal();
        }}
      >
        <Icon size={18} aria-hidden="true" />
        {mode === "add" && label}
      </button>
      <dialog
        className="content-dialog"
        ref={dialog}
        aria-labelledby={heading}
      >
        <header>
          <h2 id={heading}>{label}</h2>
          <button
            type="button"
            className="action-control"
            aria-label="बन्द गर्नुहोस्"
            onClick={() => dialog.current?.close()}
          >
            <X size={20} />
          </button>
        </header>
        {mode === "delete" && <p>{title}</p>}
        {children}
      </dialog>
    </>
  );
}

