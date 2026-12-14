import { useState, type FormEvent, type MouseEvent } from "react";
import type { Category } from "../../models/category";
import styles from "./add-category-modal.module.scss";

interface AddCategoryModalProps {
  onClose: () => void;
  onCreate: (name: string) => Category;
}

export function AddCategoryModal({ onClose, onCreate }: AddCategoryModalProps) {
  const [name, setName] = useState("");
  const [error, setError] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    try {
      onCreate(name);
      onClose();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "We couldn't add that category.");
    }
  }

  function handleBackdropMouseDown(event: MouseEvent<HTMLDivElement>) {
    if (event.target === event.currentTarget) onClose();
  }

  return (
    <div className={styles.backdrop} onMouseDown={handleBackdropMouseDown}>
      <section className={styles.modal} role="dialog" aria-modal="true" aria-labelledby="category-modal-title">
        <button className={styles.closeButton} aria-label="Close" onClick={onClose}>×</button>
        <span className={styles.modalIcon} aria-hidden="true">+</span>
        <p className={styles.eyebrow}>MAKE IT YOURS</p><h2 id="category-modal-title">Add a category</h2>
        <p className={styles.description}>Create a category that fits how your household spends.</p>
        <form onSubmit={handleSubmit}>
          <label htmlFor="category-name">Category name</label>
          <input id="category-name" autoFocus maxLength={32} value={name} onChange={(event) => setName(event.target.value)} placeholder="e.g. Eating out" />
          {error && <p className={styles.errorMessage} role="alert">{error}</p>}
          <div className={styles.actions}>
            <button type="button" className={styles.secondaryButton} onClick={onClose}>Cancel</button>
            <button type="submit" className={styles.primaryButton}>Add category</button>
          </div>
        </form>
      </section>
    </div>
  );
}
