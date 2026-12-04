<script>
  import Home from './lib/Home.svelte';
  import NonprofitMatched from './lib/NonprofitMatched.svelte';
  import NonprofitPickups from './lib/NonprofitPickups.svelte';
  import NonprofitNeedsProfile from './lib/NonprofitNeedsProfile.svelte';
  import ClaimModal from './lib/ClaimModal.svelte';
  import {
    cloneInitialDonations,
    cloneInitialProfile,
    matchesNeedsProfile
  } from './lib/mockData.js';

  let activeScreen = $state('home');
  let donations = $state(cloneInitialDonations());
  let profile = $state(cloneInitialProfile());
  let claimTarget = $state(null);
  let toastMessage = $state('');
  let toastTimer;

  const NONPROFIT_TABS = [
    { id: 'matched', label: 'Matched Food' },
    { id: 'pickups', label: 'Pickups' },
    { id: 'needs', label: 'Needs Profile' }
  ];

  function showToast(message) {
    toastMessage = message;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastMessage = '';
    }, 3200);
  }

  function navigateTo(screen) {
    activeScreen = screen;
    claimTarget = null;
  }

  function openClaimModal(donation) {
    claimTarget = donation;
  }

  function handleConfirmClaim({ id, scheduledSlot, volunteerNote }) {
    donations = donations.map((item) =>
      item.id === id
        ? {
            ...item,
            status: 'Pickup Scheduled',
            scheduledSlot,
            volunteerNote
          }
        : item
    );
    claimTarget = null;
    showToast(`Pickup scheduled for ${scheduledSlot}`);
  }

  function handleConfirmCollection(id) {
    donations = donations.map((item) =>
      item.id === id
        ? {
            ...item,
            status: 'Collected'
          }
        : item
    );
    showToast('Collection confirmed.');
  }

  function handleCompletePickup(id) {
    donations = donations.map((item) =>
      item.id === id
        ? {
            ...item,
            status: 'Completed',
            completedDate: 'Today'
          }
        : item
    );
    showToast('Pickup completed and added to history.');
  }

  function handleSaveProfile(updatedProfile) {
    profile = updatedProfile;
    showToast('Needs profile updated.');
  }
</script>

<div class="app-shell">
  <!-- Nonprofit Global Header (shown across all nonprofit screens) -->
  {#if activeScreen !== 'home'}
    <header class="nonprofit-navbar">
      <div class="navbar-inner">
        <div class="navbar-left">
          <button
            type="button"
            class="nav-brand"
            onclick={() => navigateTo('home')}
            title="Return to Home"
          >
            <svg class="nav-brand-icon" viewBox="0 0 28 28" width="28" height="28" aria-hidden="true">
              <circle cx="14" cy="14" r="14" fill="#1B4332" />
              <circle cx="14" cy="14" r="8.5" fill="none" stroke="#FAF8F5" stroke-width="1.6" />
              <path d="M10.5 15.5 Q14 8.5 19 12 Q15.5 18.5 10.5 15.5 Z" fill="#95D5B2" />
            </svg>
            <span>PlatePledge</span>
          </button>

          <nav class="nonprofit-tabs" aria-label="Nonprofit workspace navigation">
            {#each NONPROFIT_TABS as tab (tab.id)}
              <button
                type="button"
                class="np-tab"
                class:active={activeScreen === tab.id}
                onclick={() => navigateTo(tab.id)}
              >
                {tab.label}
              </button>
            {/each}
          </nav>
        </div>

        <div class="navbar-right">
          <span class="org-pill">{profile.orgName}</span>
          <button
            type="button"
            class="logout-btn"
            onclick={() => navigateTo('home')}
          >
            Logout ↩
          </button>
        </div>
      </div>
    </header>
  {/if}

  <main class="main-content">
    {#if activeScreen === 'home'}
      <Home
        orgName={profile.orgName}
        onEnterNonprofit={() => navigateTo('matched')}
      />
    {:else if activeScreen === 'matched'}
      <NonprofitMatched
        {donations}
        {profile}
        onOpenClaim={openClaimModal}
        onNavigate={navigateTo}
      />
    {:else if activeScreen === 'pickups'}
      <NonprofitPickups
        {donations}
        onSchedulePickup={openClaimModal}
        onConfirmCollection={handleConfirmCollection}
        onCompletePickup={handleCompletePickup}
        onNavigate={navigateTo}
      />
    {:else if activeScreen === 'needs'}
      <NonprofitNeedsProfile
        {profile}
        {donations}
        onSaveProfile={handleSaveProfile}
        onViewMatched={() => navigateTo('matched')}
      />
    {/if}
  </main>

  {#if claimTarget}
    <ClaimModal
      donation={claimTarget}
      isMatched={matchesNeedsProfile(claimTarget, profile)}
      onCancel={() => (claimTarget = null)}
      onConfirm={handleConfirmClaim}
    />
  {/if}

  {#if toastMessage}
    <div class="toast-banner" role="status" aria-live="polite">
      {toastMessage}
    </div>
  {/if}
</div>

<style>
  .app-shell {
    min-height: 100vh;
    display: flex;
    flex-direction: column;
  }

  .nonprofit-navbar {
    background: #FFFFFF;
    border-bottom: 1px solid #E7E5E4;
  }

  .navbar-inner {
    max-width: 1080px;
    min-height: 60px;
    margin: 0 auto;
    padding: 0 24px;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
  }

  .navbar-left {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 28px;
  }

  .nav-brand {
    padding: 0;
    border: 0;
    background: transparent;
    display: inline-flex;
    align-items: center;
    gap: 9px;
    font-size: 17px;
    font-weight: 700;
    color: #1B4332;
  }

  .nav-brand-icon {
    display: block;
  }

  .nonprofit-tabs {
    display: flex;
    align-items: stretch;
    gap: 24px;
  }

  .np-tab {
    position: relative;
    min-height: 60px;
    padding: 0 2px;
    border: 0;
    background: transparent;
    color: #57534E;
    font-size: 13.5px;
    font-weight: 500;
  }

  .np-tab:hover {
    color: #1C1917;
  }

  .np-tab.active {
    color: #B45309;
    font-weight: 700;
  }

  .np-tab.active::after {
    content: '';
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    height: 4px;
    border-radius: 2px 2px 0 0;
    background: #D97706;
  }

  .navbar-right {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .org-pill {
    padding: 6px 14px;
    border-radius: 999px;
    background: #FEF3C7;
    color: #92400E;
    font-size: 11.5px;
    font-weight: 700;
  }

  .logout-btn {
    min-height: 32px;
    padding: 6px 14px;
    border: 0;
    border-radius: 8px;
    background: #1B4332;
    color: #FFFFFF;
    font-size: 12px;
    font-weight: 700;
  }

  .logout-btn:hover {
    background: #143326;
  }

  .main-content {
    flex: 1;
  }

  .toast-banner {
    position: fixed;
    right: 20px;
    bottom: 20px;
    z-index: 60;
    padding: 11px 16px;
    border-radius: 10px;
    background: #1B4332;
    color: #FFFFFF;
    font-size: 13px;
    font-weight: 600;
    box-shadow: 0 8px 20px rgba(27, 67, 50, 0.25);
  }

  @media (max-width: 760px) {
    .navbar-inner {
      padding: 10px 16px;
    }

    .np-tab {
      min-height: 42px;
    }
  }
</style>
