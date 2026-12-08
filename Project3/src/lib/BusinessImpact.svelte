<script>
  import { computeBusinessImpact } from './mockData.js';

  let {
    donations = [],
    onCopyBadge = () => {},
    onDownloadBadge = () => {}
  } = $props();

  let impact = $derived(computeBusinessImpact(donations));
</script>

<section class="impact-page" aria-labelledby="impact-title">
  <header class="page-heading">
    <h1 id="impact-title">Community Impact &amp; Recognition</h1>
    <p>Earned badges are based on transparent, completed donation milestones.</p>
  </header>

  <div class="impact-grid">
    <div class="impact-main">
      <div class="kpi-grid">
        <article class="kpi"><span>DONATIONS</span><strong>{impact.completedCount}</strong><small>Completed gifts</small></article>
        <article class="kpi"><span>FOOD RESCUED</span><strong>{impact.totalLbs} lb</strong><small>Diverted from waste</small></article>
        <article class="kpi"><span>PARTNERS</span><strong>{impact.partnerCount}</strong><small>Local nonprofits</small></article>
      </div>

      <section class="progress-card">
        <div class="card-title-row">
          <h2>Recognition Progress</h2>
          <strong>{impact.progressSummary}</strong>
        </div>
        <div class="progress-track"><span style={`width: ${impact.progressPercent}%`}></span></div>
        <ul>
          {#each impact.milestones as milestone (milestone.name)}
            <li class:earned={milestone.isEarned && !milestone.isCurrent} class:current={milestone.isCurrent}>
              {milestone.text}
            </li>
          {/each}
        </ul>
      </section>

      <section class="recent-card">
        <h2>Recent Completed Donations</h2>
        {#each impact.recentDonations as item, index (item.id || item.title)}
          <div class="recent-row" class:has-divider={index > 0}>
            <strong>{item.title}</strong>
            <span>{item.partner}</span>
            <b>Completed</b>
          </div>
        {/each}
      </section>
    </div>

    <aside class="badge-card">
      <h2>Shareable Partner Badge</h2>
      <p>Display on your storefront or website.</p>
      <div class="badge-preview" aria-label={`${impact.currentBadge} badge preview for Maple Street Bakery`}>
        <div class="badge-border">
          <span class="badge-star" aria-hidden="true">★</span>
          <span class="badge-label">PLATEPLEDGE PARTNER</span>
          <strong>{impact.currentBadge}</strong>
          <span class="badge-business">Maple Street Bakery</span>
          <span class="badge-total">{impact.totalLbs} lb Donated • {impact.completedCount} Gifts</span>
        </div>
      </div>
      <button class="copy-button" type="button" onclick={onCopyBadge}>Copy Website Badge Embed</button>
      <button class="download-button" type="button" onclick={onDownloadBadge}>Download Printable Window Sticker</button>
    </aside>
  </div>
</section>

<style>
  .impact-page { max-width: 1080px; margin: 0 auto; padding: 18px 24px 24px; }
  .page-heading { margin-bottom: 18px; }
  .page-heading h1 { margin: 0 0 5px; color: #1C1917; font-size: 21px; }
  .page-heading p { margin: 0; color: #57534E; font-size: 12px; }
  .impact-grid { display: grid; grid-template-columns: minmax(0, 1.48fr) minmax(300px, 1fr); gap: 20px; align-items: start; }
  .impact-main { display: grid; gap: 16px; }
  .kpi-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; }
  .kpi, .progress-card, .recent-card, .badge-card {
    border: 1px solid #E7E5E4;
    border-radius: 13px;
    background: #FFFFFF;
    box-shadow: 0 4px 12px rgba(27, 67, 50, 0.07);
  }
  .kpi { min-height: 92px; padding: 13px 15px; display: flex; flex-direction: column; gap: 4px; }
  .kpi span { color: #57534E; font-size: 10px; font-weight: 700; }
  .kpi strong { color: #1B4332; font-size: 24px; }
  .kpi small { color: #78716C; font-size: 10px; }
  .progress-card { padding: 18px; }
  .card-title-row { display: flex; align-items: baseline; justify-content: space-between; gap: 10px; }
  .progress-card h2, .recent-card h2, .badge-card h2 { margin: 0; font-size: 14px; }
  .card-title-row strong { color: #B45309; font-size: 11px; white-space: nowrap; }
  .progress-track { height: 10px; margin: 13px 0 16px; border-radius: 6px; background: #E7E5E4; overflow: hidden; }
  .progress-track span { display: block; height: 100%; border-radius: inherit; background: #D97706; transition: width 0.25s ease; }
  .progress-card ul { margin: 0; padding: 0; list-style: none; display: grid; gap: 12px; color: #78716C; font-size: 11.5px; }
  .progress-card li.earned { color: #1B4332; font-weight: 700; }
  .progress-card li.current { color: #B45309; font-weight: 700; }
  .recent-card { padding: 17px 18px; }
  .recent-card h2 { margin-bottom: 12px; }
  .recent-row { display: grid; grid-template-columns: minmax(150px, 1fr) minmax(120px, 1fr) auto; align-items: center; gap: 10px; padding: 10px 0; font-size: 10.5px; }
  .recent-row.has-divider { border-top: 1px solid #E7E5E4; }
  .recent-row strong { font-size: 11px; }
  .recent-row span { color: #57534E; }
  .recent-row b { color: #065F46; font-size: 10px; }
  .badge-card { padding: 18px; }
  .badge-card > p { margin: 5px 0 14px; color: #57534E; font-size: 11px; }
  .badge-preview { padding: 10px; border-radius: 16px; background: #1B4332; }
  .badge-border { min-height: 205px; padding: 17px 10px; border: 1.5px dashed #95D5B2; border-radius: 12px; display: flex; align-items: center; flex-direction: column; }
  .badge-star { width: 48px; height: 48px; margin-bottom: 10px; border-radius: 50%; background: #D97706; color: white; display: grid; place-items: center; font-size: 23px; }
  .badge-label { margin-bottom: 12px; color: #95D5B2; font-size: 9px; font-weight: 700; letter-spacing: 1px; }
  .badge-border > strong { color: white; text-align: center; font-size: 16px; }
  .badge-business { margin-top: 8px; color: #D8F3DC; font-size: 12px; }
  .badge-total { margin-top: 12px; padding: 6px 16px; border-radius: 999px; background: #2D6A4F; color: white; font-size: 10px; font-weight: 700; }
  .copy-button, .download-button { width: 100%; min-height: 38px; margin-top: 12px; border-radius: 8px; font-size: 11px; font-weight: 700; }
  .copy-button { border: 0; background: #1B4332; color: white; }
  .download-button { min-height: 34px; margin-top: 8px; border: 1px solid #1B4332; background: #FAF8F5; color: #1B4332; }
  @media (max-width: 760px) { .impact-grid { grid-template-columns: 1fr; } }
  @media (max-width: 560px) {
    .impact-page { padding: 16px; }
    .kpi-grid { grid-template-columns: 1fr; }
    .kpi { min-height: 80px; }
    .recent-row { grid-template-columns: 1fr auto; }
    .recent-row span { grid-row: 2; }
    .recent-row b { grid-column: 2; grid-row: 1 / span 2; }
    .card-title-row { align-items: flex-start; flex-direction: column; }
  }
</style>
