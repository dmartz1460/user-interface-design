<script>
  let {
    templates = [],
    onNewTemplate = () => {},
    onPostTemplate = () => {},
    onEditTemplate = () => {},
    onDeleteTemplate = () => {}
  } = $props();
</script>

<section class="templates-page" aria-labelledby="templates-title">
  <header class="page-heading">
    <div>
      <h1 id="templates-title">Reusable Listing Templates</h1>
      <p>Save recurring surplus items so staff can publish a donation in a single click.</p>
    </div>
    <button class="new-template" type="button" onclick={onNewTemplate}>+ New Template</button>
  </header>

  {#if templates.length === 0}
    <div class="empty-templates">
      <p>No reusable templates yet. Use “New Template” to create one.</p>
    </div>
  {:else}
    <div class="template-grid">
      {#each templates as template, index (template.id)}
        <article class="template-card">
          <div class={`card-accent accent-${index % 3}`}></div>
          <div class="template-topline">
            <span class="category-pill" class:prepared={template.categoryLabel === 'Prepared Food'}>
              {template.categoryLabel === 'Bread' ? 'Bakery / Bread' : template.categoryLabel}
            </span>
            <span class="use-count">Used {template.uses}x</span>
          </div>
          <h2>{template.name}</h2>
          <p class="description">{template.description}</p>
          <div class="divider"></div>
          <dl>
            <div><dt>Qty:</dt><dd>{template.quantity} (default)</dd></div>
            <div><dt>Handling:</dt><dd>{template.storage}</dd></div>
            <div><dt>Pickup:</dt><dd>{template.pickupWindow} • {template.pickupLocation}</dd></div>
          </dl>
          <div class="card-actions">
            <button class="post-now" type="button" onclick={() => onPostTemplate(template)}>Post Now →</button>
            <button class="edit-template" type="button" onclick={() => onEditTemplate(template)}>Edit</button>
            <button
              class="delete-template"
              type="button"
              aria-label={`Delete ${template.name}`}
              onclick={() => onDeleteTemplate(template)}
            >
              Delete
            </button>
          </div>
        </article>
      {/each}
    </div>
  {/if}

  <aside class="tip-card">
    <span class="tip-icon" aria-hidden="true">✓</span>
    <div>
      <h2>Keep listings broad — skip item-by-item counting</h2>
      <p>
        List broad categories and approximate amounts (for example, “5 lbs. Mixed Produce”). PlatePledge matches
        <br class="desktop-break" /> each listing with nonprofits whose needs and pickup capacity fit.
      </p>
    </div>
  </aside>
</section>

<style>
  .templates-page {
    max-width: 1080px;
    margin: 0 auto;
    padding: 18px 24px 24px;
  }

  .page-heading {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    margin-bottom: 20px;
  }

  .page-heading h1 {
    margin: 0 0 5px;
    color: #1B4332;
    font-size: 21px;
  }

  .page-heading p { margin: 0; color: #57534E; font-size: 12px; }

  .new-template,
  .post-now {
    min-height: 38px;
    padding: 8px 16px;
    border: 0;
    border-radius: 9px;
    background: #1B4332;
    color: #FFFFFF;
    font-size: 14px;
    font-weight: 700;
  }

  .template-grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 16px;
    align-items: start;
  }

  .empty-templates {
    padding: 28px;
    border: 1px dashed #D6D3D1;
    border-radius: 14px;
    background: #FFFFFF;
    text-align: center;
  }
  .empty-templates p { margin: 0 0 14px; color: #57534E; font-size: 14px; }

  .template-card {
    position: relative;
    overflow: hidden;
    padding: 21px 17px 18px;
    border: 1px solid #E7E5E4;
    border-radius: 14px;
    background: #FFFFFF;
    box-shadow: 0 4px 12px rgba(27, 67, 50, 0.07);
    display: flex;
    flex-direction: column;
  }

  .card-accent { position: absolute; inset: 0 0 auto; height: 7px; background: #1B4332; }
  .accent-1 { background: #2D6A4F; }
  .accent-2 { background: #D97706; }

  .template-topline { display: flex; justify-content: space-between; align-items: center; gap: 8px; }
  .category-pill {
    padding: 5px 11px;
    border-radius: 999px;
    background: #D8F3DC;
    color: #1B4332;
    font-size: 12px;
    font-weight: 700;
  }
  .category-pill.prepared { background: #FEF3C7; color: #92400E; }
  .use-count { color: #78716C; font-size: 12px; white-space: nowrap; }

  .template-card h2 { margin: 14px 0 5px; font-size: 18px; }
  .description { margin: 0; color: #57534E; font-size: 14px; }
  .divider { height: 1px; margin: 14px 0; background: #E7E5E4; }

  dl { margin: 0; display: grid; gap: 10px; }
  dl div { display: flex; gap: 4px; font-size: 13px; }
  dt { font-weight: 700; }
  dd { margin: 0; color: #44403C; }

  .card-actions {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 60px 68px;
    gap: 8px;
    margin-top: 14px;
  }
  .post-now { min-height: 38px; }
  .edit-template {
    border: 1px solid #D6D3D1;
    border-radius: 8px;
    background: #FAF8F5;
    color: #44403C;
    font-size: 14px;
    font-weight: 700;
  }
  .delete-template {
    border: 1px solid #FECACA;
    border-radius: 8px;
    background: #FEF2F2;
    color: #B91C1C;
    font-size: 13px;
    font-weight: 700;
  }

  .tip-card {
    display: flex;
    align-items: center;
    gap: 16px;
    margin-top: 18px;
    padding: 20px 18px;
    border: 1px solid #E7E5E4;
    border-radius: 14px;
    background: #FFFFFF;
    box-shadow: 0 4px 12px rgba(27, 67, 50, 0.07);
  }
  .tip-icon {
    width: 42px;
    height: 42px;
    flex-shrink: 0;
    border-radius: 10px;
    background: #D8F3DC;
    color: #1B4332;
    display: grid;
    place-items: center;
    font-size: 20px;
    font-weight: 700;
  }
  .tip-card h2 { margin: 0 0 7px; font-size: 16px; }
  .tip-card p { margin: 0; color: #57534E; font-size: 14px; line-height: 1.55; }

  @media (max-width: 760px) {
    .template-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }
  @media (max-width: 520px) {
    .templates-page { padding: 16px; }
    .page-heading { align-items: stretch; flex-direction: column; }
    .new-template { width: 100%; }
    .template-grid { grid-template-columns: 1fr; }
    .desktop-break { display: none; }
  }
</style>
