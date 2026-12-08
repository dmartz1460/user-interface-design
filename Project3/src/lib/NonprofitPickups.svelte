<script>
  let {
    donations = [],
    now = Date.now(),
    onSchedulePickup = () => {},
    onUnclaim = () => {},
    onConfirmCollection = () => {},
    onCompletePickup = () => {},
    onNavigate = () => {}
  } = $props();

  const LIFECYCLE_STEPS = [1, 2, 3, 4, 5];
  const CLAIM_SCHEDULING_WINDOW_MS = 24 * 60 * 60 * 1000;

  const STATUS_META = {
    Claimed: {
      step: 2,
      badgeClass: 'badge-claimed',
      barColor: '#1D4ED8',
      hint: 'Step 2 of 5 • Next step: Select an exact arrival window with the donor'
    },
    'Pickup Scheduled': {
      step: 3,
      badgeClass: 'badge-scheduled',
      barColor: '#D97706',
      hint: 'Step 3 of 5 • Next step: Confirm once volunteer picks up food'
    },
    Collected: {
      step: 4,
      badgeClass: 'badge-collected',
      barColor: '#4338CA',
      hint: 'Step 4 of 5 • Food collected — mark completed to close out into history'
    }
  };

  let upcomingPickups = $derived(
    donations.filter((item) =>
      ['Claimed', 'Pickup Scheduled', 'Collected'].includes(item.status)
    )
  );

  let completedPickups = $derived(
    donations.filter((item) =>
      ['Completed', 'Cancelled'].includes(item.status)
    )
  );

  function segmentColor(indexStep, currentStep, activeColor) {
    if (indexStep < currentStep) return '#1B4332';
    if (indexStep === currentStep) return activeColor;
    return '#E7E5E4';
  }

  function formatCountdown(remainingMs) {
    const totalSeconds = Math.ceil(remainingMs / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    return [hours, minutes, seconds]
      .map((part) => String(part).padStart(2, '0'))
      .join(':');
  }
</script>

<section class="pickups-page" aria-labelledby="pickups-heading">
  <header class="page-header">
    <h1 id="pickups-heading">My Pickups &amp; History</h1>
    <p class="page-subtitle">
      Track pickups and history. Schedule claimed donations within 24 hours to keep the claim active.
    </p>
  </header>

  <section class="section-block" aria-labelledby="upcoming-heading">
    <h2 id="upcoming-heading" class="section-title upcoming-title">
      Upcoming Pickups ({upcomingPickups.length})
    </h2>

    {#if upcomingPickups.length === 0}
      <div class="empty-upcoming">
        <p>No active pickups right now.</p>
        <button
          type="button"
          class="browse-btn"
          onclick={() => onNavigate('matched')}
        >
          Browse matched food →
        </button>
      </div>
    {:else}
      <div class="pickup-list">
        {#each upcomingPickups as pickup (pickup.id)}
          {@const meta = STATUS_META[pickup.status]}
          {@const remainingMs = pickup.status === 'Claimed' && Number.isFinite(pickup.claimedAt)
            ? Math.min(
                CLAIM_SCHEDULING_WINDOW_MS,
                Math.max(0, pickup.claimedAt + CLAIM_SCHEDULING_WINDOW_MS - now)
              )
            : 0}
          <article class="pickup-card">
            <div class="pickup-info">
              <div class="title-row">
                <h3>{pickup.title}</h3>
                <span class={`status-badge ${meta.badgeClass}`}>
                  {pickup.status}
                </span>
              </div>

              <p class="pickup-meta">
                {pickup.donorName} ({pickup.distance}) •
                {pickup.scheduledSlot ? `Scheduled ${pickup.scheduledSlot}` : pickup.windowLabel} •
                {pickup.instructions || pickup.categoryLabel}
              </p>

              <div class="progress-bar" aria-label={`Step ${meta.step} of 5`}>
                {#each LIFECYCLE_STEPS as stepNum}
                  <span
                    class="progress-segment"
                    style={`background-color: ${segmentColor(stepNum, meta.step, meta.barColor)}`}
                  ></span>
                {/each}
              </div>

              <p class="step-hint">{meta.hint}</p>
            </div>

            <div class="pickup-action">
              {#if pickup.status === 'Pickup Scheduled'}
                <div class="action-group">
                  <button
                    type="button"
                    class="action-btn btn-confirm"
                    onclick={() => onConfirmCollection(pickup.id)}
                  >
                    Confirm Collection ✓
                  </button>
                  <button
                    type="button"
                    class="action-btn btn-edit"
                    onclick={() => onSchedulePickup(pickup)}
                  >
                    Edit Pickup Time
                  </button>
                  <button
                    type="button"
                    class="action-btn btn-unclaim"
                    onclick={() => onUnclaim(pickup.id)}
                  >
                    Unclaim Donation
                  </button>
                </div>
              {:else if pickup.status === 'Claimed'}
                <div class="action-group">
                  <p class="claim-countdown" role="timer" aria-live="off">
                    Schedule within {formatCountdown(remainingMs)}
                  </p>
                  <button
                    type="button"
                    class="action-btn btn-schedule"
                    onclick={() => onSchedulePickup(pickup)}
                  >
                    Schedule Pickup Time
                  </button>
                  <button
                    type="button"
                    class="action-btn btn-unclaim"
                    onclick={() => onUnclaim(pickup.id)}
                  >
                    Unclaim Donation
                  </button>
                </div>
              {:else if pickup.status === 'Collected'}
                <button
                  type="button"
                  class="action-btn btn-complete"
                  onclick={() => onCompletePickup(pickup.id)}
                >
                  Mark Completed ✓
                </button>
              {/if}
            </div>
          </article>
        {/each}
      </div>
    {/if}
  </section>

  <section class="section-block" aria-labelledby="completed-heading">
    <h2 id="completed-heading" class="section-title completed-title">
      Completed Pickups ({completedPickups.length})
    </h2>

    <div class="history-card">
      {#if completedPickups.length === 0}
        <p class="history-empty">Completed pickups will appear here.</p>
      {:else}
        {#each completedPickups as item, index (item.id)}
          {@const isCancelled = item.status === 'Cancelled'}
          <div class="history-row" class:has-border={index > 0}>
            <span class="history-item">{item.title}</span>
            <span class="history-donor">{item.donorName}</span>
            <span class="history-date">
              {isCancelled ? item.cancelledDate || 'Cancelled' : item.completedDate || 'Completed'}
            </span>
            <span class={isCancelled ? 'cancelled-badge' : 'completed-badge'}>
              {isCancelled ? 'Cancelled' : 'Completed'}
            </span>
          </div>
        {/each}
      {/if}
    </div>
  </section>
</section>

<style>
  .pickups-page {
    max-width: 1080px;
    margin: 0 auto;
    padding: 28px 24px 40px;
  }

  .page-header {
    margin-bottom: 22px;
  }

  .page-header h1 {
    margin: 0 0 6px;
    font-size: 23px;
    font-weight: 700;
    color: #1C1917;
  }

  .page-subtitle {
    margin: 0;
    font-size: 13px;
    color: #57534E;
  }

  .section-block + .section-block {
    margin-top: 24px;
  }

  .section-title {
    margin: 0 0 12px;
    font-size: 16px;
    font-weight: 700;
  }

  .upcoming-title {
    color: #1B4332;
  }

  .completed-title {
    color: #1C1917;
  }

  .pickup-list {
    display: flex;
    flex-direction: column;
    gap: 14px;
  }

  .pickup-card {
    padding: 18px 22px;
    border-radius: 14px;
    background: #FFFFFF;
    border: 1px solid #E7E5E4;
    box-shadow: 0 4px 12px rgba(27, 67, 50, 0.07);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 24px;
  }

  .pickup-info {
    flex: 1;
    min-width: 0;
  }

  .title-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 10px;
    margin-bottom: 6px;
  }

  .title-row h3 {
    margin: 0;
    font-size: 16px;
    font-weight: 700;
    color: #1C1917;
  }

  .status-badge {
    display: inline-flex;
    align-items: center;
    padding: 4px 12px;
    border-radius: 999px;
    font-size: 11px;
    font-weight: 700;
  }

  .badge-scheduled {
    background: #FEF3C7;
    color: #92400E;
  }

  .badge-claimed {
    background: #DBEAFE;
    color: #1D4ED8;
  }

  .badge-collected {
    background: #E0E7FF;
    color: #4338CA;
  }

  .pickup-meta {
    margin: 0 0 6px;
    font-size: 12.5px;
    color: #57534E;
  }

  .progress-bar {
    display: grid;
    grid-template-columns: repeat(5, minmax(0, 108px));
    gap: 5px;
    margin: 10px 0 8px;
  }

  .progress-segment {
    height: 6px;
    border-radius: 999px;
  }

  .step-hint {
    margin: 0;
    font-size: 11px;
    color: #78716C;
  }

  .claim-countdown {
    margin: 0 0 2px;
    color: #B91C1C;
    font-size: 11.5px;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    text-align: right;
  }

  .pickup-action {
    flex-shrink: 0;
  }

  .action-group {
    min-width: 178px;
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .action-btn {
    min-width: 178px;
    min-height: 36px;
    padding: 6px 12px;
    border: 0;
    border-radius: 8px;
    color: #FFFFFF;
    font-size: 12px;
    font-weight: 700;
    transition: background-color 0.15s ease;
  }

  .btn-confirm {
    background: #1B4332;
  }

  .btn-confirm:hover {
    background: #143326;
  }

  .btn-schedule {
    background: #D97706;
  }

  .btn-schedule:hover {
    background: #B45309;
  }

  .btn-edit {
    border: 1px solid #D97706;
    background: #FFFBEB;
    color: #D97706;
  }

  .btn-edit:hover {
    background: #FEF3C7;
  }

  .btn-unclaim {
    border: 1px solid #FECACA;
    background: #FEF2F2;
    color: #B91C1C;
  }

  .btn-unclaim:hover {
    background: #FEE2E2;
  }

  .btn-complete {
    background: #059669;
  }

  .btn-complete:hover {
    background: #047857;
  }

  .empty-upcoming {
    padding: 24px;
    border-radius: 14px;
    background: #FFFFFF;
    border: 1px dashed #D6D3D1;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
  }

  .empty-upcoming p {
    margin: 0;
    font-size: 13px;
    color: #57534E;
  }

  .browse-btn {
    min-height: 36px;
    padding: 6px 14px;
    border: 0;
    border-radius: 8px;
    background: #D97706;
    color: #FFFFFF;
    font-size: 12px;
    font-weight: 700;
  }

  .history-card {
    padding: 4px 20px;
    border-radius: 14px;
    background: #FFFFFF;
    border: 1px solid #E7E5E4;
    box-shadow: 0 4px 12px rgba(27, 67, 50, 0.07);
  }

  .history-row {
    padding: 14px 0;
    display: grid;
    grid-template-columns: minmax(0, 2fr) minmax(0, 1.2fr) minmax(0, 0.8fr) auto;
    align-items: center;
    gap: 14px;
  }

  .history-row.has-border {
    border-top: 1px solid #E7E5E4;
  }

  .history-item {
    font-size: 13px;
    font-weight: 700;
    color: #1C1917;
  }

  .history-donor {
    font-size: 12.5px;
    color: #57534E;
  }

  .history-date {
    font-size: 12.5px;
    color: #78716C;
  }

  .completed-badge {
    padding: 4px 14px;
    border-radius: 999px;
    background: #D1FAE5;
    color: #065F46;
    font-size: 11px;
    font-weight: 700;
    text-align: center;
  }

  .cancelled-badge {
    padding: 4px 14px;
    border-radius: 999px;
    background: #FEF2F2;
    color: #B91C1C;
    font-size: 11px;
    font-weight: 700;
    text-align: center;
  }

  .history-empty {
    margin: 14px 0;
    font-size: 12.5px;
    color: #78716C;
  }

  @media (max-width: 780px) {
    .pickup-card {
      flex-direction: column;
      align-items: stretch;
    }

    .action-btn {
      width: 100%;
    }

    .history-row {
      grid-template-columns: 1fr auto;
      gap: 6px 12px;
    }

    .history-donor,
    .history-date {
      grid-column: 1;
    }

    .completed-badge {
      grid-column: 2;
      grid-row: 1;
    }
  }
</style>
