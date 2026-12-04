<script>
  import { PRODUCE_CATEGORIES, matchesNeedsProfile } from './mockData.js';

  let {
    donations = [],
    profile,
    onOpenClaim = () => {},
    onNavigate = () => {}
  } = $props();

  let matchedDonations = $derived(
    donations.filter(
      (item) => item.status === 'Available' && matchesNeedsProfile(item, profile)
    )
  );

  let upcomingPickups = $derived(
    donations.filter(
      (item) => item.status === 'Pickup Scheduled' || item.status === 'Claimed'
    )
  );

  let activeNeedLabels = $derived([
    ...PRODUCE_CATEGORIES.filter((cat) => profile.selectedProduce.includes(cat.id)).map(
      (cat) => cat.label
    ),
    ...profile.customNeeds
  ]);
</script>

<section class="matched-page" aria-labelledby="matched-heading">
  <header class="page-header">
    <div>
      <h1 id="matched-heading">Matched Donations Near You</h1>
      <p class="page-subtitle">
        Matched to your selected produce needs • Next Pantry Day: {profile.pantryDay}
      </p>
    </div>
  </header>

  <div class="matched-layout">
    <div class="listings-col">
      {#if matchedDonations.length === 0}
        <div class="empty-card">
          <h2>No available donations match your current needs</h2>
          <p>
            Select additional produce categories or custom items in your Needs Profile to see more local surplus posts.
          </p>
          <button
            type="button"
            class="empty-btn"
            onclick={() => onNavigate('needs')}
          >
            Edit produce needs →
          </button>
        </div>
      {:else}
        {#each matchedDonations as donation (donation.id)}
          <article class="donation-card">
            <div class="card-main">
              <div class="badge-row">
                <span class="match-pill">✓ Matches: {donation.categoryLabel}</span>
                <span class="storage-pill">{donation.storage}</span>
              </div>
              <h2>{donation.title}</h2>
              <p class="meta-primary">
                {donation.donorName} • {donation.distance} • {donation.windowLabel}
              </p>
              <p class="meta-secondary">{donation.packaging}</p>
            </div>

            <button
              type="button"
              class="claim-btn"
              onclick={() => onOpenClaim(donation)}
            >
              Review &amp; Claim
            </button>
          </article>
        {/each}
      {/if}
    </div>

    <aside class="sidebar-col" aria-label="Pantry summary">
      <section class="sidebar-card">
        <div class="sidebar-header">
          <h2>Upcoming Pickups</h2>
          <button
            type="button"
            class="text-link"
            onclick={() => onNavigate('pickups')}
          >
            View all →
          </button>
        </div>

        {#if upcomingPickups.length === 0}
          <p class="sidebar-empty">No upcoming pickups scheduled yet.</p>
        {:else}
          <div class="pickup-preview-list">
            {#each upcomingPickups as pickup (pickup.id)}
              <button
                type="button"
                class="pickup-preview"
                class:is-scheduled={pickup.status === 'Pickup Scheduled'}
                onclick={() => onNavigate('pickups')}
              >
                <span class="preview-status">
                  {pickup.status === 'Pickup Scheduled'
                    ? `${pickup.scheduledSlot} • Scheduled`
                    : `${pickup.windowLabel} • Claimed`}
                </span>
                <span class="preview-item">
                  {pickup.donorName} — {pickup.title}
                </span>
              </button>
            {/each}
          </div>
        {/if}
      </section>

      <section class="sidebar-card">
        <h2 class="needs-title">Active Produce Needs</h2>

        {#if activeNeedLabels.length === 0}
          <p class="sidebar-empty">No produce categories selected.</p>
        {:else}
          <div class="needs-pill-grid">
            {#each activeNeedLabels as label}
              <span class="need-pill">✓ {label}</span>
            {/each}
          </div>
        {/if}

        <button
          type="button"
          class="edit-needs-link"
          onclick={() => onNavigate('needs')}
        >
          Edit produce needs →
        </button>
      </section>
    </aside>
  </div>
</section>

<style>
  .matched-page {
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

  .matched-layout {
    display: grid;
    grid-template-columns: minmax(0, 1.85fr) minmax(270px, 1fr);
    gap: 20px;
    align-items: start;
  }

  .listings-col {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .donation-card {
    padding: 18px 20px;
    border-radius: 12px;
    background: #FFFFFF;
    border: 1px solid #E7E5E4;
    box-shadow: 0 4px 12px rgba(27, 67, 50, 0.07);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 18px;
  }

  .card-main {
    min-width: 0;
  }

  .badge-row {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-bottom: 10px;
  }

  .match-pill,
  .storage-pill {
    display: inline-flex;
    align-items: center;
    padding: 4px 11px;
    border-radius: 999px;
    font-size: 11px;
    font-weight: 700;
  }

  .match-pill {
    background: #D8F3DC;
    color: #1B4332;
  }

  .storage-pill {
    background: #F5F5F4;
    color: #57534E;
  }

  .donation-card h2 {
    margin: 0 0 6px;
    font-size: 16px;
    font-weight: 700;
    color: #1C1917;
  }

  .meta-primary {
    margin: 0 0 5px;
    font-size: 12.5px;
    color: #57534E;
  }

  .meta-secondary {
    margin: 0;
    font-size: 11.5px;
    color: #78716C;
  }

  .claim-btn {
    flex-shrink: 0;
    min-width: 128px;
    min-height: 40px;
    padding: 8px 16px;
    border: 0;
    border-radius: 8px;
    background: #D97706;
    color: #FFFFFF;
    font-size: 12.5px;
    font-weight: 700;
    transition: background-color 0.15s ease;
  }

  .claim-btn:hover {
    background: #B45309;
  }

  .empty-card {
    padding: 32px 24px;
    border-radius: 14px;
    background: #FFFFFF;
    border: 1px dashed #D6D3D1;
    text-align: center;
  }

  .empty-card h2 {
    margin: 0 0 8px;
    font-size: 16px;
    color: #1C1917;
  }

  .empty-card p {
    margin: 0 0 18px;
    font-size: 13px;
    color: #57534E;
  }

  .empty-btn {
    min-height: 38px;
    padding: 8px 18px;
    border: 0;
    border-radius: 8px;
    background: #D97706;
    color: #FFFFFF;
    font-size: 12.5px;
    font-weight: 700;
  }

  .sidebar-col {
    display: flex;
    flex-direction: column;
    gap: 18px;
  }

  .sidebar-card {
    padding: 18px;
    border-radius: 14px;
    background: #FFFFFF;
    border: 1px solid #E7E5E4;
    box-shadow: 0 4px 12px rgba(27, 67, 50, 0.07);
  }

  .sidebar-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    margin-bottom: 12px;
  }

  .sidebar-card h2 {
    margin: 0;
    font-size: 15px;
    font-weight: 700;
    color: #1C1917;
  }

  .needs-title {
    margin-bottom: 12px !important;
  }

  .text-link {
    padding: 0;
    border: 0;
    background: transparent;
    color: #B45309;
    font-size: 12px;
    font-weight: 700;
  }

  .text-link:hover {
    text-decoration: underline;
  }

  .pickup-preview-list {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .pickup-preview {
    width: 100%;
    padding: 11px 12px;
    border: 1px solid transparent;
    border-radius: 8px;
    background: #F5F5F4;
    text-align: left;
    display: flex;
    flex-direction: column;
    gap: 4px;
    transition: border-color 0.15s ease;
  }

  .pickup-preview:hover {
    border-color: #D6D3D1;
  }

  .pickup-preview.is-scheduled {
    background: #FFFBEB;
    border-color: #FDE68A;
  }

  .preview-status {
    font-size: 11.5px;
    font-weight: 700;
    color: #1C1917;
  }

  .is-scheduled .preview-status {
    color: #92400E;
  }

  .preview-item {
    font-size: 11.5px;
    color: #57534E;
  }

  .is-scheduled .preview-item {
    color: #78350F;
  }

  .needs-pill-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 8px;
    margin-bottom: 14px;
  }

  .need-pill {
    padding: 6px 10px;
    border-radius: 999px;
    background: #D8F3DC;
    color: #1B4332;
    font-size: 11px;
    font-weight: 700;
    text-align: center;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .edit-needs-link {
    padding: 0;
    border: 0;
    background: transparent;
    color: #B45309;
    font-size: 12.5px;
    font-weight: 700;
  }

  .edit-needs-link:hover {
    text-decoration: underline;
  }

  .sidebar-empty {
    margin: 0 0 10px;
    font-size: 12px;
    color: #78716C;
  }

  @media (max-width: 820px) {
    .matched-layout {
      grid-template-columns: 1fr;
    }
  }

  @media (max-width: 540px) {
    .donation-card {
      flex-direction: column;
      align-items: stretch;
    }

    .claim-btn {
      width: 100%;
    }
  }
</style>
