<script>
  import { onMount } from 'svelte';

  let { template, onCancel, onConfirm } = $props();
  let dialog;
  let cancelButton;

  onMount(() => {
    const modal = dialog;
    modal.showModal();
    cancelButton.focus();

    return () => {
      if (modal.open) modal.close();
    };
  });

  function handleCancel(event) {
    event.preventDefault();
    onCancel();
  }
</script>

<dialog
  bind:this={dialog}
  class="delete-modal"
  aria-labelledby="delete-template-title"
  aria-describedby="delete-template-description"
  oncancel={handleCancel}
>
  <header class="modal-header">
    <h2 id="delete-template-title">Delete Template</h2>
    <button type="button" class="close-button" aria-label="Close dialog" onclick={onCancel}>✕</button>
  </header>

  <div class="modal-content">
    <p id="delete-template-description">
      Delete <strong>{template.name}</strong>? This cannot be undone.
    </p>
    <div class="modal-actions">
      <button bind:this={cancelButton} class="cancel-button" type="button" onclick={onCancel}>Cancel</button>
      <button class="delete-button" type="button" onclick={onConfirm}>Delete Template</button>
    </div>
  </div>
</dialog>

<style>
  .delete-modal {
    width: min(460px, calc(100% - 40px));
    padding: 0;
    border: 1px solid #E7E5E4;
    border-radius: 16px;
    background: #FFFFFF;
    box-shadow: 0 12px 32px rgba(27, 67, 50, 0.16);
    color: #1C1917;
  }

  .delete-modal::backdrop {
    background: rgba(28, 25, 23, 0.48);
  }

  .modal-header {
    min-height: 54px;
    padding: 12px 21px;
    background: #1B4332;
    color: #FFFFFF;
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .modal-header h2 { margin: 0; font-size: 16px; }
  .close-button { padding: 4px; border: 0; background: transparent; color: #95D5B2; font-weight: 700; }
  .modal-content { padding: 20px 21px; }
  .modal-content p { margin: 0 0 22px; color: #44403C; font-size: 14px; line-height: 1.5; overflow-wrap: anywhere; }
  .modal-actions { display: flex; justify-content: flex-end; gap: 8px; }
  .modal-actions button { min-height: 40px; padding: 8px 16px; border-radius: 8px; font-size: 13px; font-weight: 700; }
  .cancel-button { border: 1px solid #D6D3D1; background: #FAF8F5; color: #44403C; }
  .delete-button { border: 0; background: #B91C1C; color: #FFFFFF; }
  .delete-button:hover { background: #991B1B; }
</style>
