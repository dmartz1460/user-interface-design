<script>
  import { onMount } from 'svelte';
  import Home from './lib/Home.svelte';
  import NonprofitMatched from './lib/NonprofitMatched.svelte';
  import NonprofitPickups from './lib/NonprofitPickups.svelte';
  import NonprofitNeedsProfile from './lib/NonprofitNeedsProfile.svelte';
  import ConfirmClaimModal from './lib/ConfirmClaimModal.svelte';
  import ClaimModal from './lib/ClaimModal.svelte';
  import BusinessDashboard from './lib/BusinessDashboard.svelte';
  import BusinessTemplates from './lib/BusinessTemplates.svelte';
  import BusinessImpact from './lib/BusinessImpact.svelte';
  import PostModal from './lib/PostModal.svelte';
  import DeleteTemplateModal from './lib/DeleteTemplateModal.svelte';
  import ConfirmUnclaimModal from './lib/ConfirmUnclaimModal.svelte';
  import ConfirmRemoveDonationModal from './lib/ConfirmRemoveDonationModal.svelte';
  import {
    computeBusinessImpact,
    matchesNeedsProfile,
    splitWindowIntoHalfHourSlots
  } from './lib/mockData.js';
  import {
    addDonation,
    deleteTemplate,
    donations,
    profile,
    saveTemplate,
    templates,
    removeDonation,
    releaseDonation,
    updateDonation,
    updateProfile
  } from './lib/backend.js';

  const SCREEN_ROUTES = {
    home: '/',
    matched: '/nonprofit/matched',
    pickups: '/nonprofit/pickups',
    needs: '/nonprofit/needs',
    'business-dashboard': '/business/dashboard',
    'business-templates': '/business/templates',
    'business-impact': '/business/impact'
  };

  function getScreenFromHash() {
    const route = window.location.hash.slice(1) || SCREEN_ROUTES.home;
    return Object.entries(SCREEN_ROUTES).find(([, path]) => path === route)?.[0] || 'home';
  }

  function resetTransientUI() {
    reviewClaimTarget = null;
    scheduleTarget = null;
    postModalOpen = false;
    postModalMode = 'post';
    postTemplate = null;
    deleteTarget = null;
    unclaimTarget = null;
    removeTarget = null;
  }

  function syncScreenFromHash() {
    const screen = getScreenFromHash();
    const route = SCREEN_ROUTES[screen];

    if (window.location.hash.slice(1) !== route) {
      window.history.replaceState(
        null,
        '',
        `${window.location.pathname}${window.location.search}#${route}`
      );
    }

    activeScreen = screen;
    resetTransientUI();
  }

  let activeScreen = $state(getScreenFromHash());
  let reviewClaimTarget = $state(null);
  let scheduleTarget = $state(null);
  let postModalOpen = $state(false);
  let postModalMode = $state('post');
  let postTemplate = $state(null);
  let deleteTarget = $state(null);
  let unclaimTarget = $state(null);
  let removeTarget = $state(null);
  let toastMessage = $state('');
  let currentTime = $state(Date.now());
  let toastTimer;

  onMount(() => {
    syncScreenFromHash();
    window.addEventListener('hashchange', syncScreenFromHash);

    const countdownTimer = setInterval(() => {
      currentTime = Date.now();
      const expiredClaims = $donations.filter(
        (donation) =>
          donation.status === 'Claimed' &&
          Number.isFinite(donation.claimedAt) &&
          currentTime >= donation.claimedAt + 24 * 60 * 60 * 1000
      );

      if (expiredClaims.length > 0) {
        expiredClaims.forEach((donation) => {
          releaseDonation(donation.id);
          if (scheduleTarget?.id === donation.id) {
            scheduleTarget = null;
          }
          if (removeTarget?.id === donation.id) {
            removeTarget = null;
          }
        });
        showToast(
          expiredClaims.length === 1
            ? 'The pickup scheduling window expired. The donation is available again.'
            : 'Pickup scheduling windows expired. The donations are available again.'
        );
      }
    }, 1000);

    return () => {
      window.removeEventListener('hashchange', syncScreenFromHash);
      clearInterval(countdownTimer);
    };
  });

  const BUSINESS_TABS = [
    { id: 'business-dashboard', label: 'Dashboard' },
    { id: 'business-templates', label: 'Templates' },
    { id: 'business-impact', label: 'Impact & Badges' }
  ];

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
    const route = SCREEN_ROUTES[screen];
    if (!route) {
      throw new Error(`Unknown screen: ${screen}`);
    }

    activeScreen = screen;
    resetTransientUI();

    if (window.location.hash !== `#${route}`) {
      window.location.hash = route;
    }
  }

  let isBusinessScreen = $derived(
    BUSINESS_TABS.some((tab) => tab.id === activeScreen)
  );

  function openPostModal(template = null) {
    postTemplate = template;
    postModalMode = 'post';
    postModalOpen = true;
  }

  function openTemplateModal(mode, template = null) {
    postTemplate = template;
    postModalMode = mode;
    postModalOpen = true;
  }

  function getDaysFromToday(dateValue) {
    const selected = new Date(`${dateValue}T12:00:00`);
    const today = new Date();
    today.setHours(12, 0, 0, 0);
    return Math.max(0, Math.round((selected.getTime() - today.getTime()) / 86400000));
  }

  function handleBusinessPost(post) {
    const newDonation = {
      id: `business-${Date.now()}-${$donations.length}`,
      status: 'Available',
      title: post.title,
      quantity: post.quantity,
      quantityLbs: post.quantityLbs,
      categoryId: post.categoryId,
      categoryLabel: post.categoryLabel,
      storage: post.storage,
      donorName: 'Maple Street Bakery',
      address: '112 Maple St',
      distance: '1.8 mi',
      pickupDate: post.pickupDate,
      pickupDateLabel: post.pickupDateLabel,
      pickupTimeSlot: post.pickupTimeSlot,
      windowLabel: post.pickupWindow,
      slotDayLabel: (post.pickupDateLabel || '').toUpperCase(),
      slots: post.pickupSlots?.length
        ? post.pickupSlots
        : splitWindowIntoHalfHourSlots(post.pickupTimeSlot),
      packaging: post.notes || 'Prepared for pickup',
      instructions: post.pickupLocation,
      scheduledSlot: '',
      volunteerNote: '',
      completedDate: ''
    };

    addDonation(newDonation);

    if (post.templateId) {
      const usedTemplate = $templates.find((template) => template.id === post.templateId);
      if (usedTemplate) {
        saveTemplate({ ...usedTemplate, uses: usedTemplate.uses + 1 });
      }
    } else if (post.saveAsTemplate) {
      const savedTemplate = {
        id: `template-${Date.now()}-${$templates.length}`,
        categoryId: post.categoryId,
        categoryLabel: post.categoryLabel,
        name: post.templateName || post.description,
        description: post.description,
        quantity: post.quantity,
        storage: post.storage,
        pickupWindow: post.pickupWindow,
        pickupDayOffset: getDaysFromToday(post.pickupDate),
        pickupTimeSlot: post.pickupTimeSlot,
        pickupLocation: post.pickupLocation,
        notes: post.notes,
        uses: 1
      };

      saveTemplate(savedTemplate);
    }

    postModalOpen = false;
    postTemplate = null;
    showToast('Surplus listing published.');
  }

  function handleSaveTemplate(templateDraft) {
    const existingTemplate = templateDraft.templateId
      ? $templates.find((template) => template.id === templateDraft.templateId)
      : null;

    if (templateDraft.templateId && !existingTemplate) {
      showToast('Could not find that template. Please reopen the template editor.');
      return;
    }

    saveTemplate({
      id: existingTemplate?.id || `template-${Date.now()}-${$templates.length}`,
      categoryId: templateDraft.categoryId,
      categoryLabel: templateDraft.categoryLabel,
      name: templateDraft.name,
      description: templateDraft.description,
      quantity: templateDraft.quantity,
      storage: templateDraft.storage,
      pickupWindow: templateDraft.pickupWindow,
      pickupDayOffset: getDaysFromToday(templateDraft.pickupDate),
      pickupTimeSlot: templateDraft.pickupTimeSlot,
      pickupLocation: templateDraft.pickupLocation,
      notes: templateDraft.notes,
      uses: existingTemplate?.uses || 0
    });

    postModalOpen = false;
    postTemplate = null;
    postModalMode = 'post';
    showToast(existingTemplate ? 'Template updated.' : 'Template created.');
  }

  function handleDeleteTemplate(template) {
    deleteTarget = template;
  }

  function confirmDeleteTemplate() {
    deleteTemplate(deleteTarget.id);
    deleteTarget = null;
    showToast('Template deleted.');
  }

  async function handleCopyBadge() {
    const impact = computeBusinessImpact($donations);
    const embed = `<a href="https://dmartz1460.github.io/user-interface-design/"><strong>PlatePledge ${impact.currentBadge}</strong> — Maple Street Bakery (${impact.totalLbs} lb Donated)</a>`;
    try {
      await navigator.clipboard.writeText(embed);
      showToast('Badge embed copied to clipboard.');
    } catch (error) {
      showToast('Could not access the clipboard. Please copy the badge embed manually.');
    }
  }

  function handleDownloadBadge() {
    const impact = computeBusinessImpact($donations);
    const badge = `<svg xmlns="http://www.w3.org/2000/svg" width="520" height="300" viewBox="0 0 520 300"><rect width="520" height="300" rx="24" fill="#1B4332"/><circle cx="260" cy="72" r="32" fill="#D97706"/><text x="260" y="83" text-anchor="middle" fill="#fff" font-size="32">★</text><text x="260" y="138" text-anchor="middle" fill="#95D5B2" font-family="Arial,sans-serif" font-size="14" font-weight="700">PLATEPLEDGE PARTNER</text><text x="260" y="180" text-anchor="middle" fill="#fff" font-family="Arial,sans-serif" font-size="24" font-weight="700">${impact.currentBadge}</text><text x="260" y="216" text-anchor="middle" fill="#D8F3DC" font-family="Arial,sans-serif" font-size="17">Maple Street Bakery</text><text x="260" y="254" text-anchor="middle" fill="#fff" font-family="Arial,sans-serif" font-size="14">${impact.totalLbs} lb Donated • ${impact.completedCount} Gifts</text></svg>`;
    const url = URL.createObjectURL(new Blob([badge], { type: 'image/svg+xml' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'platepledge-partner-badge.svg';
    link.click();
    URL.revokeObjectURL(url);
    showToast('Printable badge downloaded.');
  }

  function openReviewClaimModal(donation) {
    reviewClaimTarget = donation;
  }

  function handleConfirmReviewClaim(id) {
    updateDonation(id, {
      status: 'Claimed',
      claimedBy: $profile.orgName,
      claimedAt: Date.now(),
      scheduledSlot: '',
      volunteerNote: ''
    });
    reviewClaimTarget = null;
    showToast('Donation claimed. Schedule a pickup time on Pickups.');
  }

  function openSchedulePickupModal(donation) {
    scheduleTarget = donation;
  }

  function handleConfirmSchedule({ id, scheduledSlot, volunteerNote }) {
    const donation = $donations.find((item) => item.id === id);
    if (!donation || !['Claimed', 'Pickup Scheduled'].includes(donation.status)) {
      scheduleTarget = null;
      showToast('This donation is no longer claimed and cannot be scheduled.');
      return;
    }

    if (
      donation.status === 'Claimed' &&
      Number.isFinite(donation.claimedAt) &&
      Date.now() >= donation.claimedAt + 24 * 60 * 60 * 1000
    ) {
      releaseDonation(id);
      scheduleTarget = null;
      showToast('The pickup scheduling window expired. The donation is available again.');
      return;
    }

    updateDonation(id, {
      status: 'Pickup Scheduled',
      claimedBy: $profile.orgName,
      scheduledSlot,
      volunteerNote
    });
    scheduleTarget = null;
    showToast(`Pickup scheduled for ${scheduledSlot}`);
  }

  function openUnclaimConfirmation(id) {
    unclaimTarget = $donations.find(
      (donation) =>
        donation.id === id &&
        ['Claimed', 'Pickup Scheduled'].includes(donation.status)
    ) || null;
  }

  function confirmUnclaimDonation() {
    if (!unclaimTarget) return;
    releaseDonation(unclaimTarget.id);
    unclaimTarget = null;
    showToast('Donation unclaimed and made available again.');
  }

  function handleConfirmCollection(id) {
    const donation = $donations.find((item) => item.id === id);
    if (!donation || donation.status !== 'Pickup Scheduled') {
      showToast('This donation is no longer scheduled for pickup.');
      return;
    }

    updateDonation(id, { status: 'Collected' });
    showToast('Collection confirmed.');
  }

  function openRemoveDonationConfirmation(id) {
    removeTarget = $donations.find(
      (donation) =>
        donation.id === id &&
        ['Available', 'Claimed', 'Pickup Scheduled'].includes(donation.status)
    ) || null;
  }

  function confirmRemoveDonation() {
    if (!removeTarget) return;

    const donation = $donations.find((item) => item.id === removeTarget.id);
    if (!donation || !['Available', 'Claimed', 'Pickup Scheduled'].includes(donation.status)) {
      removeTarget = null;
      showToast('This donation can no longer be removed.');
      return;
    }

    const wasClaimed = ['Claimed', 'Pickup Scheduled'].includes(donation.status);
    removeDonation(donation.id);
    removeTarget = null;
    showToast(
      wasClaimed
        ? 'Donation cancelled and added to the nonprofit pickup history.'
        : 'Donation removed from active listings.'
    );
  }

  function handleCompletePickup(id) {
    const existing = $donations.find((item) => item.id === id);
    updateDonation(id, {
      status: 'Completed',
      completedDate: 'Today',
      completedAt: Date.now(),
      claimedBy: existing?.claimedBy || $profile.orgName
    });
    showToast('Pickup completed and added to history.');
  }

  function handleSaveProfile(updatedProfile) {
    updateProfile(updatedProfile);
    showToast('Needs profile updated.');
  }
</script>

<div class="app-shell">
  <!-- Workspace navigation -->
  {#if activeScreen !== 'home'}
    <header class="nonprofit-navbar" class:business-navbar={isBusinessScreen}>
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

          <nav class="nonprofit-tabs" aria-label={isBusinessScreen ? 'Business workspace navigation' : 'Nonprofit workspace navigation'}>
            {#each (isBusinessScreen ? BUSINESS_TABS : NONPROFIT_TABS) as tab (tab.id)}
              <button
                type="button"
                class="np-tab"
                class:business-tab={isBusinessScreen}
                class:active={activeScreen === tab.id}
                onclick={() => navigateTo(tab.id)}
              >
                {tab.label}
              </button>
            {/each}
          </nav>
        </div>

        <div class="navbar-right">
          <span class="org-pill">{isBusinessScreen ? 'Maple Street Bakery' : $profile.orgName}</span>
          <button
            type="button"
            class="logout-btn"
            class:nonprofit-logout={!isBusinessScreen}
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
        orgName={$profile.orgName}
        onEnterNonprofit={() => navigateTo('matched')}
        onEnterBusiness={() => navigateTo('business-dashboard')}
      />
    {:else if activeScreen === 'matched'}
      <NonprofitMatched
        donations={$donations}
        profile={$profile}
        onOpenClaim={openReviewClaimModal}
        onNavigate={navigateTo}
      />
    {:else if activeScreen === 'pickups'}
      <NonprofitPickups
        donations={$donations}
        now={currentTime}
        onSchedulePickup={openSchedulePickupModal}
        onUnclaim={openUnclaimConfirmation}
        onConfirmCollection={handleConfirmCollection}
        onCompletePickup={handleCompletePickup}
        onNavigate={navigateTo}
      />
    {:else if activeScreen === 'needs'}
      <NonprofitNeedsProfile
        profile={$profile}
        donations={$donations}
        onSaveProfile={handleSaveProfile}
        onViewMatched={() => navigateTo('matched')}
      />
    {:else if activeScreen === 'business-dashboard'}
      <BusinessDashboard
        donations={$donations}
        templates={$templates}
        onPost={openPostModal}
        onQuickPost={openPostModal}
        onConfirmCollection={handleConfirmCollection}
        onCompleteDonation={handleCompletePickup}
        onRemoveDonation={openRemoveDonationConfirmation}
        onNavigate={navigateTo}
      />
    {:else if activeScreen === 'business-templates'}
      <BusinessTemplates
        templates={$templates}
        onNewTemplate={() => openTemplateModal('create-template')}
        onPostTemplate={openPostModal}
        onEditTemplate={(template) => openTemplateModal('edit-template', template)}
        onDeleteTemplate={handleDeleteTemplate}
      />
    {:else if activeScreen === 'business-impact'}
      <BusinessImpact
        donations={$donations}
        onCopyBadge={handleCopyBadge}
        onDownloadBadge={handleDownloadBadge}
      />
    {/if}
  </main>

  {#if reviewClaimTarget}
    <ConfirmClaimModal
      donation={reviewClaimTarget}
      isMatched={matchesNeedsProfile(reviewClaimTarget, $profile)}
      onCancel={() => (reviewClaimTarget = null)}
      onConfirm={handleConfirmReviewClaim}
    />
  {/if}

  {#if scheduleTarget}
    <ClaimModal
      donation={scheduleTarget}
      isMatched={matchesNeedsProfile(scheduleTarget, $profile)}
      onCancel={() => (scheduleTarget = null)}
      onConfirm={handleConfirmSchedule}
    />
  {/if}

  {#if postModalOpen}
    <PostModal
      mode={postModalMode}
      template={postTemplate}
      templates={$templates}
      onCancel={() => {
        postModalOpen = false;
        postTemplate = null;
        postModalMode = 'post';
      }}
      onPublish={handleBusinessPost}
      onSaveTemplate={handleSaveTemplate}
    />
  {/if}

  {#if deleteTarget}
    <DeleteTemplateModal
      template={deleteTarget}
      onCancel={() => (deleteTarget = null)}
      onConfirm={confirmDeleteTemplate}
    />
  {/if}

  {#if unclaimTarget}
    <ConfirmUnclaimModal
      donation={unclaimTarget}
      onCancel={() => (unclaimTarget = null)}
      onConfirm={confirmUnclaimDonation}
    />
  {/if}

  {#if removeTarget}
    <ConfirmRemoveDonationModal
      donation={removeTarget}
      onCancel={() => (removeTarget = null)}
      onConfirm={confirmRemoveDonation}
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

  .business-tab.active {
    color: #1B4332;
  }

  .business-tab.active::after {
    background: #1B4332;
  }

  .business-navbar .org-pill {
    background: #D8F3DC;
    color: #1B4332;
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

  .logout-btn.nonprofit-logout {
    background: #D97706;
  }

  .logout-btn.nonprofit-logout:hover {
    background: #B45309;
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
