<script>
  let {
    orgName = 'Chester Christian Pantry',
    onEnterNonprofit = () => {}
  } = $props();

  let businessNotice = $state('');

  function handleBusinessClick() {
    businessNotice = 'Business views are out of scope for this nonprofit skeleton.';
  }
</script>

<section class="home-page" aria-labelledby="home-hero-title">
  <div class="bg-orb orb-green" aria-hidden="true"></div>
  <div class="bg-orb orb-amber" aria-hidden="true"></div>

  <div class="home-container">
    <header class="home-header">
      <div class="brand-lockup">
        <svg class="brand-icon" viewBox="0 0 36 36" width="36" height="36" aria-hidden="true">
          <circle cx="18" cy="18" r="18" fill="#1B4332" />
          <circle cx="18" cy="18" r="11" fill="none" stroke="#FAF8F5" stroke-width="2" />
          <path d="M13.5 20 Q18 11 24.5 15.5 Q20 24 13.5 20 Z" fill="#95D5B2" />
        </svg>
        <span class="brand-name">PlatePledge</span>
      </div>

      <div class="prototype-pill">
        <span class="status-dot" aria-hidden="true"></span>
        <span>Prototype • No Login Required</span>
      </div>
    </header>

    <div class="hero">
      <h1 id="home-hero-title">Good food deserves a destination.</h1>
      <p>
        Choose a workspace to donate local surplus or claim produce matched to your pantry’s needs.
      </p>
    </div>

    <div class="role-grid">
      <article class="role-card">
        <div class="card-accent accent-business"></div>
        <div class="card-body">
          <div class="card-heading">
            <div class="role-icon icon-business" aria-hidden="true">
              <svg viewBox="0 0 28 28" width="24" height="24" fill="none" stroke="#1B4332" stroke-width="2.2" stroke-linejoin="round">
                <path d="M4 13 L14 4 L24 13 V24 H4 Z" />
                <line x1="11" y1="24" x2="11" y2="17" />
              </svg>
            </div>
            <div>
              <p class="role-eyebrow eyebrow-business">FOOD BUSINESS</p>
              <h2>Share Surplus Food</h2>
            </div>
          </div>

          <p class="role-subtitle">Built for independent bakeries, cafés, &amp; grocers.</p>

          <ul class="role-bullets">
            <li>Post broad food categories or reuse templates</li>
            <li>Track donations from Available to Completed</li>
            <li>View impact totals &amp; earn community badges</li>
          </ul>

          <button type="button" class="role-btn btn-business" onclick={handleBusinessClick}>
            Enter Business Dashboard →
          </button>

          {#if businessNotice}
            <p class="scope-note" role="status">{businessNotice}</p>
          {:else}
            <p class="demo-account">Demo account: Maple Street Bakery</p>
          {/if}
        </div>
      </article>

      <article class="role-card">
        <div class="card-accent accent-nonprofit"></div>
        <div class="card-body">
          <div class="card-heading">
            <div class="role-icon icon-nonprofit" aria-hidden="true">
              <svg viewBox="0 0 28 28" width="24" height="24" fill="none" stroke="#B45309" stroke-width="2.2" stroke-linejoin="round">
                <path d="M3 13 H25 L22 24 H6 Z" />
                <path d="M9 13 C9 5 19 5 19 13" />
              </svg>
            </div>
            <div>
              <p class="role-eyebrow eyebrow-nonprofit">COMMUNITY NONPROFIT</p>
              <h2>Find Matched Produce</h2>
            </div>
          </div>

          <p class="role-subtitle">Built for volunteer pantries &amp; local programs.</p>

          <ul class="role-bullets">
            <li>Set the produce types your pantry needs</li>
            <li>Auto-match with fresh local business posts</li>
            <li>Claim items &amp; schedule pickups in one step</li>
          </ul>

          <button type="button" class="role-btn btn-nonprofit" onclick={onEnterNonprofit}>
            Enter Nonprofit Dashboard →
          </button>

          <p class="demo-account">Demo account: {orgName}</p>
        </div>
      </article>
    </div>

    <footer class="home-footer">
      <p>
        Both roles share the same live prototype dataset — clicking
        <strong>Logout ↩</strong> returns you to this screen.
      </p>
    </footer>
  </div>
</section>

<style>
  .home-page {
    position: relative;
    overflow: hidden;
    min-height: 100vh;
    padding: 28px 24px 40px;
    background: linear-gradient(135deg, #FAF8F5 0%, #F2EFE9 100%);
  }

  .bg-orb {
    position: absolute;
    border-radius: 50%;
    pointer-events: none;
  }

  .orb-green {
    top: -90px;
    right: -70px;
    width: 260px;
    height: 260px;
    background: #D8F3DC;
    opacity: 0.45;
  }

  .orb-amber {
    bottom: -100px;
    left: -80px;
    width: 280px;
    height: 280px;
    background: #FDE68A;
    opacity: 0.35;
  }

  .home-container {
    position: relative;
    z-index: 1;
    max-width: 920px;
    margin: 0 auto;
  }

  .home-header {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 14px;
    margin-bottom: 42px;
  }

  .brand-lockup {
    display: inline-flex;
    align-items: center;
    gap: 10px;
  }

  .brand-icon {
    display: block;
    flex-shrink: 0;
  }

  .brand-name {
    font-size: 21px;
    font-weight: 700;
    color: #1B4332;
    letter-spacing: -0.01em;
  }

  .prototype-pill {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 6px 14px;
    border-radius: 999px;
    background: #FFFFFF;
    border: 1px solid #E5E0D8;
    font-size: 12px;
    font-weight: 700;
    color: #44403C;
  }

  .status-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: #059669;
  }

  .hero {
    text-align: center;
    margin-bottom: 36px;
  }

  .hero h1 {
    margin: 0 0 10px;
    font-size: clamp(26px, 4vw, 34px);
    font-weight: 700;
    color: #1B4332;
    line-height: 1.2;
  }

  .hero p {
    margin: 0 auto;
    max-width: 600px;
    font-size: 14.5px;
    color: #57534E;
    line-height: 1.5;
  }

  .role-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 28px;
  }

  .role-card {
    overflow: hidden;
    background: #FFFFFF;
    border: 1px solid #E7E5E4;
    border-radius: 16px;
    box-shadow: 0 6px 18px rgba(27, 67, 50, 0.08);
    display: flex;
    flex-direction: column;
  }

  .card-accent {
    height: 8px;
    width: 100%;
  }

  .accent-business {
    background: #1B4332;
  }

  .accent-nonprofit {
    background: #D97706;
  }

  .card-body {
    padding: 24px 26px 22px;
    display: flex;
    flex: 1;
    flex-direction: column;
  }

  .card-heading {
    display: flex;
    align-items: center;
    gap: 14px;
    margin-bottom: 16px;
  }

  .role-icon {
    width: 48px;
    height: 48px;
    border-radius: 12px;
    display: grid;
    place-items: center;
    flex-shrink: 0;
  }

  .icon-business {
    background: #D8F3DC;
  }

  .icon-nonprofit {
    background: #FEF3C7;
  }

  .role-eyebrow {
    margin: 0 0 3px;
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.06em;
  }

  .eyebrow-business {
    color: #2D6A4F;
  }

  .eyebrow-nonprofit {
    color: #B45309;
  }

  .card-heading h2 {
    margin: 0;
    font-size: 19px;
    font-weight: 700;
    color: #1C1917;
  }

  .role-subtitle {
    margin: 0 0 14px;
    font-size: 13px;
    color: #57534E;
  }

  .role-bullets {
    margin: 0 0 22px;
    padding-left: 18px;
    display: flex;
    flex-direction: column;
    gap: 8px;
    font-size: 12.5px;
    color: #44403C;
    line-height: 1.45;
  }

  .role-btn {
    margin-top: auto;
    width: 100%;
    min-height: 46px;
    padding: 10px 16px;
    border: 0;
    border-radius: 10px;
    color: #FFFFFF;
    font-size: 14px;
    font-weight: 700;
    transition: background-color 0.15s ease, transform 0.1s ease;
  }

  .role-btn:active {
    transform: translateY(1px);
  }

  .btn-business {
    background: #1B4332;
  }

  .btn-business:hover {
    background: #143326;
  }

  .btn-nonprofit {
    background: #D97706;
  }

  .btn-nonprofit:hover {
    background: #B45309;
  }

  .demo-account,
  .scope-note {
    margin: 12px 0 0;
    text-align: center;
    font-size: 12px;
  }

  .demo-account {
    color: #78716C;
  }

  .scope-note {
    color: #92400E;
    font-weight: 600;
  }

  .home-footer {
    margin-top: 32px;
    text-align: center;
    font-size: 12.5px;
    color: #78716C;
  }

  .home-footer strong {
    color: #1B4332;
  }

  @media (max-width: 720px) {
    .role-grid {
      grid-template-columns: 1fr;
    }

    .home-header {
      margin-bottom: 28px;
    }
  }
</style>
