<script>
  import { computeBusinessImpact } from './mockData.js';

  let {
    donations = [],
    templates = [],
    onPost = () => {},
    onQuickPost = () => {},
    onConfirmCollection = () => {},
    onCompleteDonation = () => {},
    onRemoveDonation = () => {},
    onNavigate = () => {}
  } = $props();

  const BUSINESS_NAME = 'Maple Street Bakery';
  const STEP_BY_STATUS = {
    Available: 1,
    Claimed: 2,
    'Pickup Scheduled': 3,
    Collected: 4,
    Completed: 5
  };

  let businessDonations = $derived(
    donations.filter(
      (item) =>
        item.donorName === BUSINESS_NAME &&
        !['Completed', 'Cancelled'].includes(item.status)
    )
  );

  let impact = $derived(computeBusinessImpact(donations, BUSINESS_NAME));

  function donationHint(donation) {
    if (donation.status === 'Pickup Scheduled') {
      const pickupLocation = donation.instructions?.split(' • ')[0] || 'the pickup location';
      return `Step 3 of 5: Set aside at ${pickupLocation} for volunteer pickup`;
    }
    if (donation.status === 'Collected') {
      return 'Step 4 of 5: Awaiting final closeout into impact totals';
    }
    if (donation.status === 'Claimed') {
      return `Step 2 of 5: Claimed by ${donation.claimedBy || 'a nonprofit'} — awaiting pickup time selection`;
    }
    return `Step 1 of 5: Matched to local nonprofits seeking ${donation.categoryLabel}`;
  }
</script>

<section class="business-dashboard" aria-labelledby="business-dashboard-title">
  <div class="quick-post">
    <div class="quick-copy">
      <h1 id="business-dashboard-title">Have surplus food today?</h1>
      <div class="quick-templates">
        <span>Quick-repost:</span>
        {#each templates.slice(0, 2) as template (template.id)}
          <button type="button" onclick={() => onQuickPost(template)}>
            ↻ {template.name}
          </button>
        {/each}
      </div>
    </div>
    <button class="post-button" type="button" onclick={() => onPost(null)}>
      + Post Surplus Food
    </button>
  </div>

  <div class="dashboard-grid">
    <section class="donations-section" aria-labelledby="active-donations-title">
      <div class="section-heading">
        <h2 id="active-donations-title">Active Donations ({businessDonations.length})</h2>
      </div>

      {#if businessDonations.length === 0}
        <div class="empty-card">
          <h3>No active donations yet</h3>
          <p>Post surplus food to share it with nearby community organizations.</p>
        </div>
      {:else}
        {#each businessDonations as donation (donation.id)}
          {@const step = STEP_BY_STATUS[donation.status] || 1}
          <article class="donation-card">
            <div class="donation-title-row">
              <h3>{donation.title}</h3>
              <span class={`status-pill status-${donation.status.toLowerCase().replaceAll(' ', '-')}`}>
                {donation.status}
              </span>
            </div>
            <p class="donation-meta">
              {#if donation.status === 'Pickup Scheduled' && donation.scheduledSlot}
                Claimed by {donation.claimedBy || 'Chester Christian Pantry'} • {donation.scheduledSlot} • {donation.storage}
              {:else if donation.status === 'Claimed'}
                Claimed by {donation.claimedBy || 'Chester Christian Pantry'} • {donation.windowLabel} • {donation.storage}
              {:else if donation.status === 'Collected'}
                Collected by {donation.claimedBy || 'Hope Community Shelter'} • {donation.scheduledSlot || donation.windowLabel} • {donation.storage}
              {:else}
                {donation.categoryLabel} • {donation.storage} • {donation.windowLabel}
              {/if}
            </p>
            {#if donation.volunteerNote}
              <p class="volunteer-note">Volunteer pickup note: {donation.volunteerNote}</p>
            {/if}
            <div class="lifecycle" aria-label={`Step ${step} of 5`}>
              {#each [1, 2, 3, 4, 5] as stage}
                <span class:complete={stage < step} class:current={stage === step}></span>
              {/each}
            </div>
            <div class="donation-footer">
              <p class="donation-hint">{donationHint(donation)}</p>
              <div class="donation-actions">
                {#if donation.status !== 'Collected'}
                  <button
                    type="button"
                    class="remove-donation-button"
                    onclick={() => onRemoveDonation(donation.id)}
                  >
                    Remove Donation
                  </button>
                {/if}
                {#if donation.status === 'Pickup Scheduled'}
                  <button
                    type="button"
                    class="confirm-collection-button"
                    onclick={() => onConfirmCollection(donation.id)}
                  >
                    Confirm Collection ✓
                  </button>
                {/if}
                {#if donation.status === 'Collected'}
                  <button
                    type="button"
                    class="closeout-button"
                    onclick={() => onCompleteDonation(donation.id)}
                  >
                    Close Out Donation ✓
                  </button>
                {/if}
              </div>
            </div>
          </article>
        {/each}
      {/if}
    </section>

    <aside class="impact-panel" aria-labelledby="impact-panel-title">
      <h2 id="impact-panel-title">Your Community Impact</h2>
      <div class="metric-grid">
        <div class="metric"><strong>{impact.completedCount}</strong><span>Completed</span></div>
        <div class="metric"><strong>{impact.totalLbs} lb</strong><span>Food Donated</span></div>
      </div>
      <div class="partners">
        {impact.partnerCount} Community {impact.partnerCount === 1 ? 'Organization' : 'Organizations'}
      </div>
      <div class="recognition">
        <div class="recognition-heading">
          <span class="star" aria-hidden="true">★</span>
          <div>
            <span class="eyebrow">CURRENT RECOGNITION</span>
            <strong>{impact.currentBadge}</strong>
          </div>
        </div>
        <p>{impact.dashboardHint}</p>
        <div class="progress"><span style={`width: ${impact.progressPercent}%`}></span></div>
        <button type="button" onclick={() => onNavigate('business-impact')}>View Badge &amp; Embed →</button>
      </div>
    </aside>
  </div>
</section>

<style>
  .business-dashboard {
    max-width: 1080px;
    margin: 0 auto;
    padding: 18px 24px 24px;
  }

  .quick-post {
    min-height: 92px;
    padding: 16px 20px;
    margin-bottom: 16px;
    border-radius: 14px;
    background: #1B4332;
    color: #FFFFFF;
    box-shadow: 0 4px 12px rgba(27, 67, 50, 0.1);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 18px;
  }

  .quick-copy h1 {
    margin: 0 0 7px;
    font-size: 17px;
  }

  .quick-templates {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 8px;
    color: #B7E4C7;
    font-size: 12px;
  }

  .quick-templates button {
    padding: 5px 12px;
    border: 0;
    border-radius: 999px;
    background: #2D6A4F;
    color: #FFFFFF;
    font-size: 11px;
    font-weight: 700;
  }

  .post-button {
    flex-shrink: 0;
    min-height: 42px;
    padding: 9px 18px;
    border: 0;
    border-radius: 10px;
    background: #D97706;
    color: #FFFFFF;
    font-size: 13px;
    font-weight: 700;
  }

  .dashboard-grid {
    display: grid;
    grid-template-columns: minmax(0, 1.78fr) minmax(280px, 1fr);
    gap: 18px;
    align-items: start;
  }

  .section-heading {
    min-height: 30px;
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 10px;
  }

  .section-heading h2 {
    margin: 0;
    font-size: 17px;
  }

  .donation-card,
  .impact-panel,
  .empty-card {
    padding: 15px 17px;
    border: 1px solid #E7E5E4;
    border-radius: 12px;
    background: #FFFFFF;
    box-shadow: 0 4px 12px rgba(27, 67, 50, 0.07);
  }

  .donation-card + .donation-card {
    margin-top: 12px;
  }

  .donation-title-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
  }

  .donation-title-row h3 {
    margin: 0;
    font-size: 14px;
  }

  .status-pill {
    flex-shrink: 0;
    padding: 5px 10px;
    border-radius: 999px;
    font-size: 10px;
    font-weight: 700;
  }

  .status-available { background: #D8F3DC; color: #1B4332; }
  .status-claimed { background: #DBEAFE; color: #1D4ED8; }
  .status-pickup-scheduled { background: #FEF3C7; color: #92400E; }
  .status-collected { background: #E0E7FF; color: #4338CA; }

  .donation-meta {
    margin: 8px 0 12px;
    color: #57534E;
    font-size: 11px;
  }

  .volunteer-note {
    margin: -4px 0 10px;
    padding: 7px 10px;
    border-left: 3px solid #D97706;
    border-radius: 4px;
    background: #FFFBEB;
    color: #78350F;
    font-size: 11px;
    line-height: 1.4;
  }

  .lifecycle {
    display: grid;
    grid-template-columns: repeat(5, 1fr);
    gap: 4px;
  }

  .lifecycle span {
    height: 6px;
    border-radius: 3px;
    background: #E7E5E4;
  }

  .lifecycle span.complete { background: #1B4332; }
  .lifecycle span.current { background: #D97706; }

  .donation-footer {
    margin-top: 8px;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }

  .donation-actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
  }

  .donation-hint {
    margin: 0;
    color: #78716C;
    font-size: 10px;
  }

  .confirm-collection-button,
  .closeout-button {
    padding: 5px 11px;
    border: 0;
    border-radius: 7px;
    background: #1B4332;
    color: #FFFFFF;
    font-size: 11px;
    font-weight: 700;
  }

  .remove-donation-button {
    height: 25px;
    padding: 4px 11px;
    border: 1px solid #FECACA;
    border-radius: 7px;
    background: #FEF2F2;
    color: #B91C1C;
    font-size: 11px;
    font-weight: 700;
  }

  .closeout-button:hover {
    background: #143326;
  }

  .confirm-collection-button:hover {
    background: #143326;
  }

  .remove-donation-button:hover {
    background: #FEE2E2;
  }

  .impact-panel {
    margin-top: 30px;
    padding: 18px;
  }
  .impact-panel h2 { margin: 0 0 14px; color: #1B4332; font-size: 15px; }

  .metric-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;
  }

  .metric {
    min-height: 68px;
    padding: 10px 12px;
    border: 1px solid #E7E5E4;
    border-radius: 10px;
    background: #FAF8F5;
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 3px;
  }

  .metric strong { color: #1B4332; font-size: 22px; }
  .metric span { color: #57534E; font-size: 10px; }

  .partners {
    margin-top: 10px;
    padding: 14px;
    border: 1px solid #E7E5E4;
    border-radius: 10px;
    background: #FAF8F5;
    font-size: 12px;
    font-weight: 700;
  }

  .recognition {
    margin-top: 12px;
    padding: 13px;
    border: 1px solid #FCD34D;
    border-radius: 12px;
    background: #FFFBEB;
  }

  .recognition-heading { display: flex; align-items: center; gap: 10px; }
  .star {
    width: 30px;
    height: 30px;
    border-radius: 50%;
    background: #D97706;
    color: #FFFFFF;
    display: grid;
    place-items: center;
  }
  .recognition-heading div { display: grid; gap: 3px; }
  .eyebrow { color: #B45309; font-size: 9px; font-weight: 700; }
  .recognition-heading strong { color: #78350F; font-size: 12px; }
  .recognition p { margin: 12px 0 8px; color: #78350F; font-size: 10px; }
  .progress { height: 7px; border-radius: 4px; background: #FDE68A; overflow: hidden; }
  .progress span { display: block; height: 100%; border-radius: inherit; background: #D97706; transition: width 0.25s ease; }
  .recognition button {
    display: block;
    margin: 12px auto 0;
    border: 0;
    background: transparent;
    color: #B45309;
    font-size: 11px;
    font-weight: 700;
  }

  .empty-card { padding: 24px; }
  .empty-card h3 { margin: 0 0 6px; font-size: 15px; }
  .empty-card p { margin: 0; color: #57534E; font-size: 12px; }

  @media (max-width: 760px) {
    .dashboard-grid { grid-template-columns: 1fr; }
    .impact-panel { margin-top: 0; }
  }

  @media (max-width: 520px) {
    .business-dashboard { padding: 16px; }
    .quick-post { align-items: stretch; flex-direction: column; }
    .post-button { width: 100%; }
    .section-heading { align-items: flex-start; flex-direction: column; margin-bottom: 8px; }
    .donation-title-row { align-items: flex-start; flex-direction: column; }
  }
</style>
