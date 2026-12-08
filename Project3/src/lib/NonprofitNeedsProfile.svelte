<script>
  import { untrack } from 'svelte';
  import {
    PRODUCE_CATEGORIES,
    STAPLE_OPTIONS,
    matchesNeedsProfile
  } from './mockData.js';

  let {
    profile,
    donations = [],
    onSaveProfile = () => {},
    onViewMatched = () => {}
  } = $props();

  let draftProduce = $state(untrack(() => [...profile.selectedProduce]));
  let draftStaples = $state(untrack(() => [...profile.selectedStaples]));
  let draftCustomNeeds = $state(untrack(() => [...profile.customNeeds]));
  let draftPantryDay = $state(untrack(() => profile.pantryDay));
  let showCustomInput = $state(false);
  let customInput = $state('');
  let savedFeedback = $state(false);

  $effect(() => {
    draftProduce = [...profile.selectedProduce];
    draftStaples = [...profile.selectedStaples];
    draftCustomNeeds = [...profile.customNeeds];
    draftPantryDay = profile.pantryDay;
    savedFeedback = false;
  });

  let draftProfile = $derived({
    ...profile,
    selectedProduce: draftProduce,
    selectedStaples: draftStaples,
    customNeeds: draftCustomNeeds,
    pantryDay: draftPantryDay
  });

  let liveMatches = $derived(
    donations.filter(
      (item) => item.status === 'Available' && matchesNeedsProfile(item, draftProfile)
    )
  );

  let selectedCount = $derived(draftProduce.length + draftCustomNeeds.length);

  function toggleProduce(id) {
    savedFeedback = false;
    if (draftProduce.includes(id)) {
      draftProduce = draftProduce.filter((item) => item !== id);
    } else {
      draftProduce = [...draftProduce, id];
    }
  }

  function toggleStaple(staple) {
    savedFeedback = false;
    if (draftStaples.includes(staple)) {
      draftStaples = draftStaples.filter((item) => item !== staple);
    } else {
      draftStaples = [...draftStaples, staple];
    }
  }

  function addCustomNeed() {
    const trimmed = customInput.trim();
    if (!trimmed) return;
    if (!draftCustomNeeds.some((item) => item.toLowerCase() === trimmed.toLowerCase())) {
      draftCustomNeeds = [...draftCustomNeeds, trimmed];
    }
    customInput = '';
    showCustomInput = false;
    savedFeedback = false;
  }

  function removeCustomNeed(itemToRemove) {
    draftCustomNeeds = draftCustomNeeds.filter((item) => item !== itemToRemove);
    savedFeedback = false;
  }

  function commitProfile() {
    onSaveProfile({
      ...profile,
      selectedProduce: [...draftProduce],
      selectedStaples: [...draftStaples],
      customNeeds: [...draftCustomNeeds],
      pantryDay: draftPantryDay.trim() || profile.pantryDay
    });
  }

  function handleSave(event) {
    event.preventDefault();
    commitProfile();
    savedFeedback = true;
  }

  function handleViewOnMatched() {
    commitProfile();
    onViewMatched();
  }
</script>

<section class="needs-page" aria-labelledby="needs-heading">
  <header class="page-header">
    <h1 id="needs-heading">Produce &amp; Food Needs Profile</h1>
    <p class="page-subtitle">
      Select the produce your pantry is looking for to automatically match with local business listings.
    </p>
  </header>

  <div class="needs-layout">
    <form class="selector-panel" onsubmit={handleSave}>
      <div class="panel-top">
        <h2>Produce We Are Looking For</h2>
        <span class="selected-count">{selectedCount} selected</span>
      </div>

      <div class="produce-grid">
        {#each PRODUCE_CATEGORIES as category (category.id)}
          {@const isSelected = draftProduce.includes(category.id)}
          <button
            type="button"
            class="produce-tile"
            class:selected={isSelected}
            aria-pressed={isSelected}
            onclick={() => toggleProduce(category.id)}
          >
            {#if isSelected}
              <span class="tile-title">✓ {category.label}</span>
              <span class="tile-examples">{category.examples}</span>
            {:else}
              <span class="tile-unselected">+ {category.label}</span>
            {/if}
          </button>
        {/each}

        {#each draftCustomNeeds as custom (custom)}
          <button
            type="button"
            class="produce-tile selected"
            aria-pressed="true"
            title="Click to remove custom item"
            onclick={() => removeCustomNeed(custom)}
          >
            <span class="tile-title">✓ {custom}</span>
            <span class="tile-examples">Custom item (click to remove)</span>
          </button>
        {/each}

        <button
          type="button"
          class="produce-tile custom-trigger"
          onclick={() => (showCustomInput = !showCustomInput)}
        >
          <span class="custom-label">+ Custom Item</span>
        </button>
      </div>

      {#if showCustomInput}
        <div class="custom-entry-row">
          <input
            type="text"
            class="custom-input"
            bind:value={customInput}
            placeholder="Add produce or food item (e.g., Squash)"
            onkeydown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                addCustomNeed();
              }
            }}
          />
          <button type="button" class="custom-add-btn" onclick={addCustomNeed}>
            Add
          </button>
        </div>
      {/if}

      <hr class="panel-divider" />

      <div class="staples-section">
        <p class="section-label">OTHER STAPLES &amp; DISTRIBUTION WINDOW</p>
        <div class="staples-row">
          {#each STAPLE_OPTIONS as staple}
            {@const active = draftStaples.includes(staple)}
            <button
              type="button"
              class="staple-pill"
              class:active
              aria-pressed={active}
              onclick={() => toggleStaple(staple)}
            >
              {active ? '✓' : '+'} {staple}
            </button>
          {/each}

          <label class="pantry-day-pill">
            <span class="pantry-prefix">Pantry Day:</span>
            <input
              type="text"
              class="pantry-day-input"
              bind:value={draftPantryDay}
              aria-label="Pantry distribution day and capacity"
              oninput={() => (savedFeedback = false)}
            />
          </label>
        </div>
      </div>

      <button type="submit" class="save-btn">
        Save Needs &amp; Refresh Matches
      </button>

      {#if savedFeedback}
        <p class="saved-note" role="status">
          ✓ Profile saved — Matched Food now reflects {liveMatches.length} live listing(s).
        </p>
      {/if}
    </form>

    <aside class="matches-panel" aria-label="Live matching business posts">
      <div class="matches-header">
        <h2>Matching Business Posts</h2>
        <span class="live-badge">{liveMatches.length} Live</span>
      </div>

      <div class="matches-list">
        {#if liveMatches.length === 0}
          <p class="matches-empty">
            No live business posts match the current selections.
          </p>
        {:else}
          {#each liveMatches as match (match.id)}
            <article class="match-preview-card">
              <span class="match-tag">✓ Matches: {match.categoryLabel}</span>
              <h3>{match.title}</h3>
              <p class="match-meta">{match.donorName} • {match.windowLabel}</p>
              <button
                type="button"
                class="match-link"
                onclick={handleViewOnMatched}
              >
                View on Matched Food →
              </button>
            </article>
          {/each}
        {/if}
      </div>
    </aside>
  </div>
</section>

<style>
  .needs-page {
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

  .needs-layout {
    display: grid;
    grid-template-columns: minmax(0, 1.6fr) minmax(280px, 1fr);
    gap: 20px;
    align-items: start;
  }

  .selector-panel,
  .matches-panel {
    border-radius: 14px;
    background: #FFFFFF;
    border: 1px solid #E7E5E4;
    box-shadow: 0 4px 12px rgba(27, 67, 50, 0.07);
  }

  .selector-panel {
    padding: 20px 22px;
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .panel-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
  }

  .panel-top h2 {
    margin: 0;
    font-size: 15.5px;
    font-weight: 700;
    color: #1C1917;
  }

  .selected-count {
    font-size: 12px;
    font-weight: 700;
    color: #2D6A4F;
  }

  .produce-grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 12px;
  }

  .produce-tile {
    min-height: 54px;
    padding: 10px 12px;
    border-radius: 10px;
    background: #FAF8F5;
    border: 1px solid #D6D3D1;
    text-align: left;
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 3px;
    transition: border-color 0.15s ease, background-color 0.15s ease;
  }

  .produce-tile:hover {
    border-color: #2D6A4F;
  }

  .produce-tile.selected {
    min-height: 60px;
    background: #D8F3DC;
    border: 1.5px solid #2D6A4F;
  }

  .tile-title {
    font-size: 12.5px;
    font-weight: 700;
    color: #1B4332;
  }

  .tile-examples {
    font-size: 10.5px;
    color: #2D6A4F;
  }

  .tile-unselected {
    text-align: center;
    font-size: 12px;
    color: #78716C;
  }

  .custom-trigger {
    border-style: dashed;
    align-items: center;
  }

  .custom-label {
    font-size: 12px;
    font-weight: 700;
    color: #1B4332;
  }

  .custom-entry-row {
    display: flex;
    gap: 8px;
  }

  .custom-input {
    flex: 1;
    min-height: 36px;
    padding: 6px 12px;
    border-radius: 8px;
    border: 1px solid #D6D3D1;
    background: #FAF8F5;
    font-size: 12.5px;
  }

  .custom-add-btn {
    min-height: 36px;
    padding: 6px 14px;
    border: 0;
    border-radius: 8px;
    background: #1B4332;
    color: #FFFFFF;
    font-size: 12px;
    font-weight: 700;
  }

  .panel-divider {
    width: 100%;
    height: 1px;
    margin: 2px 0;
    border: 0;
    background: #E7E5E4;
  }

  .section-label {
    margin: 0 0 10px;
    font-size: 10.5px;
    font-weight: 700;
    letter-spacing: 0.04em;
    color: #57534E;
  }

  .staples-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
  }

  .staple-pill {
    min-height: 30px;
    padding: 4px 14px;
    border-radius: 999px;
    background: #FAF8F5;
    border: 1px solid #D6D3D1;
    color: #57534E;
    font-size: 11.5px;
    font-weight: 700;
  }

  .staple-pill.active {
    background: #D8F3DC;
    border-color: #2D6A4F;
    color: #1B4332;
  }

  .pantry-day-pill {
    flex: 1;
    min-width: 210px;
    min-height: 30px;
    padding: 3px 12px;
    border-radius: 999px;
    background: #FAF8F5;
    border: 1px solid #D6D3D1;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-size: 11px;
  }

  .pantry-prefix {
    font-weight: 700;
    color: #44403C;
    white-space: nowrap;
  }

  .pantry-day-input {
    width: 100%;
    min-width: 0;
    border: 0;
    outline: 0;
    background: transparent;
    font-size: 11px;
    font-weight: 700;
    color: #44403C;
  }

  .save-btn {
    min-height: 44px;
    padding: 10px 18px;
    border: 0;
    border-radius: 10px;
    background: #D97706;
    color: #FFFFFF;
    font-size: 13.5px;
    font-weight: 700;
    transition: background-color 0.15s ease;
  }

  .save-btn:hover {
    background: #B45309;
  }

  .saved-note {
    margin: 0;
    font-size: 12px;
    font-weight: 600;
    color: #1B4332;
    text-align: center;
  }

  .matches-panel {
    overflow: hidden;
  }

  .matches-header {
    padding: 14px 18px;
    background: #D97706;
    color: #FFFFFF;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
  }

  .matches-header h2 {
    margin: 0;
    font-size: 14.5px;
    font-weight: 700;
  }

  .live-badge {
    padding: 4px 11px;
    border-radius: 999px;
    background: #FEF3C7;
    color: #92400E;
    font-size: 11px;
    font-weight: 700;
  }

  .matches-list {
    padding: 16px;
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .match-preview-card {
    padding: 12px 14px;
    border-radius: 10px;
    background: #FAF8F5;
    border: 1px solid #E7E5E4;
  }

  .match-tag {
    display: inline-block;
    padding: 3px 10px;
    border-radius: 999px;
    background: #D8F3DC;
    color: #1B4332;
    font-size: 10px;
    font-weight: 700;
    margin-bottom: 8px;
  }

  .match-preview-card h3 {
    margin: 0 0 4px;
    font-size: 13px;
    font-weight: 700;
    color: #1C1917;
  }

  .match-meta {
    margin: 0 0 8px;
    font-size: 11.5px;
    color: #57534E;
  }

  .match-link {
    padding: 0;
    border: 0;
    background: transparent;
    color: #D97706;
    font-size: 11px;
    font-weight: 700;
  }

  .match-link:hover {
    text-decoration: underline;
  }

  .matches-empty {
    margin: 8px 0;
    font-size: 12.5px;
    color: #78716C;
    text-align: center;
  }

  @media (max-width: 860px) {
    .needs-layout {
      grid-template-columns: 1fr;
    }
  }

  @media (max-width: 560px) {
    .produce-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }
</style>
