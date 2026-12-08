<script>
  import { untrack } from 'svelte';

  let {
    donation,
    isMatched = true,
    onCancel = () => {},
    onConfirm = () => {}
  } = $props();

  let selectedSlot = $state(
    untrack(() => donation?.slots?.[0] || donation?.scheduledSlot || donation?.windowLabel || '')
  );
  let volunteerNote = $state(untrack(() => donation?.volunteerNote || ''));
  let validationError = $state('');

  function scheduledSlotFor(donationItem) {
    const scheduledStart = donationItem?.scheduledSlot
      ?.split(', ')
      .pop()
      ?.replace(/\s+(AM|PM)$/i, '')
      .trim();

    return donationItem?.slots?.find((slot) =>
      donationItem.scheduledSlot?.endsWith(slot)
    ) || donationItem?.slots?.find((slot) =>
      scheduledStart && slot.startsWith(scheduledStart)
    ) || donationItem?.slots?.[0] || donationItem?.scheduledSlot || donationItem?.windowLabel || '';
  }

  $effect(() => {
    if (donation) {
      selectedSlot =
        donation.status === 'Pickup Scheduled'
          ? scheduledSlotFor(donation)
          : donation.slots?.[0] || donation.scheduledSlot || donation.windowLabel || '';
      volunteerNote = donation.volunteerNote || '';
      validationError = '';
    }
  });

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

  function handleSubmit(event) {
    event.preventDefault();
    if (!selectedSlot) {
      validationError = 'Please select a pickup time slot.';
      return;
    }
    const isSlotOption = donation.slots?.includes(selectedSlot);
    const rawDayLabel = donation.pickupDateLabel || donation.slotDayLabel;
    const formattedDayLabel =
      donation.pickupDateLabel ||
      (rawDayLabel
        ? `${rawDayLabel.charAt(0)}${rawDayLabel.slice(1).toLowerCase()}`
        : '');
    const dayPrefix = isSlotOption && formattedDayLabel ? `${formattedDayLabel}, ` : '';

    onConfirm({
      id: donation.id,
      scheduledSlot: `${dayPrefix}${selectedSlot}`,
      volunteerNote: volunteerNote.trim()
    });
  }

  let modalTitle = $derived(
    donation?.status === 'Pickup Scheduled'
      ? 'Edit Scheduled Pickup'
      : donation?.status === 'Claimed'
        ? 'Schedule Pickup Time'
        : 'Review & Claim Pickup'
  );
  let submitLabel = $derived(
    donation?.status === 'Pickup Scheduled'
      ? 'Update Pickup Time'
      : donation?.status === 'Claimed'
        ? 'Confirm Scheduled Pickup'
        : 'Confirm Claim & Schedule Pickup'
  );
</script>

<svelte:window onkeydown={handleKeydown} />

{#if donation}
  <div
    class="modal-backdrop"
    role="presentation"
    onclick={handleBackdropClick}
  >
    <div
      class="claim-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="claim-modal-title"
    >
      <header class="modal-header">
        <h2 id="claim-modal-title">{modalTitle}</h2>
        <div class="header-right">
          <span class="match-status-label">
            {isMatched ? 'Needs Match' : 'Outside Needs'}
          </span>
          <span aria-hidden="true">•</span>
          <button
            type="button"
            class="close-btn"
            aria-label="Close claim dialog"
            onclick={onCancel}
          >
            ✕
          </button>
        </div>
      </header>

      <form class="modal-body" onsubmit={handleSubmit}>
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
          <p class="section-label">DONATION DETAILS</p>
          <p class="detail-line">
            <strong>Handling:</strong> {donation.storage} • {donation.packaging}
          </p>
          <p class="detail-line">
            <strong>Instructions:</strong> {donation.instructions || 'Check in at main counter'}
          </p>
        </div>

        <div class="field-group">
          <p class="field-label">
            SELECT PICKUP SLOT ({donation.slotDayLabel || 'WINDOW'}) <span class="req">*</span>
          </p>
          <div
            class="slot-grid"
            class:four-slots={donation.slots?.length === 4}
            role="radiogroup"
            aria-label="Pickup time slots"
          >
            {#each donation.slots as slot}
              <button
                type="button"
                class="slot-btn"
                class:selected={selectedSlot === slot}
                aria-pressed={selectedSlot === slot}
                onclick={() => {
                  selectedSlot = slot;
                  validationError = '';
                }}
              >
                {slot}
              </button>
            {/each}
          </div>
          {#if validationError}
            <p class="error-text" role="alert">{validationError}</p>
          {/if}
        </div>

        <div class="field-group">
          <label class="field-label" for="volunteer-note-input">
            VOLUNTEER NOTE (OPTIONAL)
          </label>
          <input
            id="volunteer-note-input"
            type="text"
            class="note-input"
            bind:value={volunteerNote}
            placeholder="Shannon arriving in blue SUV at 4:15 PM"
          />
        </div>

        <div class="modal-actions">
          <button type="button" class="btn-secondary" onclick={onCancel}>
            Not Now
          </button>
          <button type="submit" class="btn-primary">
            {submitLabel}
          </button>
        </div>
      </form>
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

  .claim-modal {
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

  .field-group {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .field-label {
    margin: 0;
    font-size: 10.5px;
    font-weight: 700;
    letter-spacing: 0.03em;
    color: #44403C;
  }

  .req {
    color: #D97706;
  }

  .slot-grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 10px;
  }

  .slot-grid.four-slots {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .slot-btn {
    min-height: 36px;
    padding: 6px 8px;
    border-radius: 8px;
    background: #FAF8F5;
    border: 1px solid #D6D3D1;
    color: #57534E;
    font-size: 12px;
    font-weight: 500;
    transition: border-color 0.15s ease, background-color 0.15s ease;
  }

  .slot-btn:hover {
    border-color: #D97706;
  }

  .slot-btn.selected {
    background: #FFFBEB;
    border: 1.5px solid #D97706;
    color: #92400E;
    font-weight: 700;
  }

  .note-input {
    width: 100%;
    min-height: 36px;
    padding: 7px 12px;
    border-radius: 8px;
    background: #FAF8F5;
    border: 1px solid #D6D3D1;
    color: #1C1917;
    font-size: 12px;
  }

  .note-input:focus {
    outline: 2px solid rgba(217, 119, 6, 0.3);
    border-color: #D97706;
  }

  .error-text {
    margin: 0;
    font-size: 11.5px;
    font-weight: 600;
    color: #B91C1C;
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
    .slot-grid,
    .slot-grid.four-slots {
      grid-template-columns: 1fr;
    }

    .modal-actions {
      grid-template-columns: 1fr;
    }
  }
</style>
