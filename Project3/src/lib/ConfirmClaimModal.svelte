<script>
  let {
    donation,
    isMatched = true,
    onCancel = () => {},
    onConfirm = () => {}
  } = $props();

  function handleKeydown(event) {
    if (event.key === 'Escape') {
      onCancel();
    }
  }

  function handleBackdropClick(event) {
    if (event.target === event.currentTarget) {
      onCancel();
    }
  }
</script>

<svelte:window onkeydown={handleKeydown} />

{#if donation}
  <div
    class="modal-backdrop"
    role="presentation"
    onclick={handleBackdropClick}
  >
    <div
      class="confirm-claim-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-claim-title"
    >
      <header class="modal-header">
        <h2 id="confirm-claim-title">Review &amp; Confirm Claim</h2>
        <div class="header-right">
          <span class="match-status-label">
            {isMatched ? 'Needs Match' : 'Outside Needs'}
          </span>
          <span aria-hidden="true">•</span>
          <button
            type="button"
            class="close-btn"
            aria-label="Close claim confirmation dialog"
            onclick={onCancel}
          >
            ✕
          </button>
        </div>
      </header>

      <div class="modal-body">
        <div class="donation-summary">
          <h3>{donation.title}</h3>
          <p>{donation.donorName} • {donation.address} ({donation.distance} away)</p>
        </div>

        <div class={isMatched ? 'match-box is-matched' : 'match-box is-unmatched'}>
          <p class="match-title">
            {#if isMatched}
              ✓ Matches Your Produce Needs Profile
            {:else}
              ! Not currently selected in your Needs Profile
            {/if}
          </p>
          <p class="match-sub">
            {isMatched ? 'Matched tag' : 'Listing category'}: {donation.categoryLabel} • Fresh for pantry day
          </p>
        </div>

        <div class="details-box">
          <p class="section-label">LISTING SUMMARY</p>
          <p class="detail-line">
            <strong>Pickup Window:</strong> {donation.windowLabel}
          </p>
          <p class="detail-line">
            <strong>Handling:</strong> {donation.storage} • {donation.packaging}
          </p>
          <p class="detail-line">
            <strong>Instructions:</strong> {donation.instructions || 'Check in at main counter'}
          </p>
        </div>

        <p class="confirm-prompt">
          Confirm claiming this donation for your pantry? After claiming, use
          <strong>Schedule Pickup Time</strong> on the Pickups page to choose a 30-minute arrival slot.
        </p>

        <div class="modal-actions">
          <button type="button" class="btn-secondary" onclick={onCancel}>
            Cancel
          </button>
          <button
            type="button"
            class="btn-primary"
            onclick={() => onConfirm(donation.id)}
          >
            Confirm Claim
          </button>
        </div>
      </div>
    </div>
  </div>
{/if}

<style>
  .modal-backdrop {
    position: fixed;
    inset: 0;
    z-index: 50;
    padding: 20px;
    background: rgba(28, 25, 23, 0.45);
    display: grid;
    place-items: center;
    overflow-y: auto;
  }

  .confirm-claim-modal {
    width: 100%;
    max-width: 460px;
    border-radius: 16px;
    background: #FFFFFF;
    border: 1px solid #E7E5E4;
    box-shadow: 0 12px 32px rgba(27, 67, 50, 0.16);
    overflow: hidden;
  }

  .modal-header {
    padding: 16px 22px;
    background: #D97706;
    color: #FFFFFF;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
  }

  .modal-header h2 {
    margin: 0;
    font-size: 16.5px;
    font-weight: 700;
  }

  .header-right {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-size: 12px;
    font-weight: 700;
    color: #FEF3C7;
  }

  .close-btn {
    border: 0;
    background: transparent;
    color: #FEF3C7;
    font-size: 15px;
    font-weight: 700;
    line-height: 1;
    padding: 4px 6px;
    border-radius: 6px;
  }

  .close-btn:hover {
    background: rgba(255, 255, 255, 0.16);
    color: #FFFFFF;
  }

  .modal-body {
    padding: 22px;
    display: flex;
    flex-direction: column;
    gap: 14px;
  }

  .donation-summary h3 {
    margin: 0 0 4px;
    font-size: 17px;
    font-weight: 700;
    color: #1C1917;
  }

  .donation-summary p {
    margin: 0;
    font-size: 12.5px;
    color: #57534E;
  }

  .match-box {
    padding: 12px 14px;
    border-radius: 10px;
  }

  .match-box.is-matched {
    background: #D8F3DC;
    border: 1px solid #95D5B2;
  }

  .match-box.is-unmatched {
    background: #FEF3C7;
    border: 1px solid #FDE68A;
  }

  .match-title {
    margin: 0 0 4px;
    font-size: 12.5px;
    font-weight: 700;
    color: #1B4332;
  }

  .is-unmatched .match-title {
    color: #92400E;
  }

  .match-sub {
    margin: 0;
    font-size: 11.5px;
    color: #2D6A4F;
  }

  .is-unmatched .match-sub {
    color: #78350F;
  }

  .details-box {
    padding: 12px 14px;
    border-radius: 10px;
    background: #FAF8F5;
    border: 1px solid #E7E5E4;
  }

  .section-label {
    margin: 0 0 8px;
    font-size: 10.5px;
    font-weight: 700;
    letter-spacing: 0.04em;
    color: #57534E;
  }

  .detail-line {
    margin: 0;
    font-size: 12px;
    color: #1C1917;
    line-height: 1.5;
  }

  .detail-line + .detail-line {
    margin-top: 4px;
  }

  .confirm-prompt {
    margin: 0;
    padding: 10px 12px;
    border-radius: 8px;
    background: #FFFBEB;
    border: 1px solid #FDE68A;
    font-size: 12px;
    color: #78350F;
    line-height: 1.45;
  }

  .modal-actions {
    margin-top: 4px;
    display: grid;
    grid-template-columns: 112px 1fr;
    gap: 12px;
  }

  .btn-secondary,
  .btn-primary {
    min-height: 38px;
    padding: 8px 14px;
    border: 0;
    border-radius: 8px;
    font-size: 12.5px;
    font-weight: 700;
  }

  .btn-secondary {
    background: #F5F5F4;
    color: #57534E;
  }

  .btn-secondary:hover {
    background: #E7E5E4;
  }

  .btn-primary {
    background: #D97706;
    color: #FFFFFF;
  }

  .btn-primary:hover {
    background: #B45309;
  }

  @media (max-width: 480px) {
    .modal-actions {
      grid-template-columns: 1fr;
    }
  }
</style>
