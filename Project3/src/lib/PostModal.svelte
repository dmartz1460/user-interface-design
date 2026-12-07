<script>
  import {
    TWO_HOUR_WINDOWS,
    normalizeTwoHourWindow,
    splitWindowIntoHalfHourSlots
  } from './mockData.js';

  let {
    mode = 'post',
    template = null,
    templates = [],
    onCancel = () => {},
    onPublish = () => {},
    onSaveTemplate = () => {}
  } = $props();

  const CATEGORIES = [
    { id: 'mixed-produce', label: 'Mixed Produce' },
    { id: 'root-veggies', label: 'Root Veggies' },
    { id: 'fresh-fruit', label: 'Fresh Fruit' },
    { id: 'bread', label: 'Bread' },
    { id: 'prepared-food', label: 'Prepared Food' }
  ];

  function toDateInputValue(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  function dateByOffset(offset = 0) {
    const date = new Date();
    date.setHours(12, 0, 0, 0);
    date.setDate(date.getDate() + offset);
    return toDateInputValue(date);
  }

  function formatPickupDate(dateValue) {
    const today = dateByOffset(0);
    const tomorrow = dateByOffset(1);
    if (dateValue === today) return 'Today';
    if (dateValue === tomorrow) return 'Tomorrow';
    return new Intl.DateTimeFormat('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric'
    }).format(new Date(`${dateValue}T12:00:00`));
  }

  function extractPoundsValue(quantityValue) {
    const match = String(quantityValue ?? '').match(/(\d+(?:\.\d+)?)/);
    return match ? match[1] : '';
  }

  function makeDraft(source) {
    if (!source) {
      return {
        categoryId: '',
        title: '',
        quantity: '',
        storage: 'Refrigerated',
        pickupDate: dateByOffset(0),
        pickupTimeSlot: TWO_HOUR_WINDOWS[16],
        pickupLocation: '',
        notes: '',
        saveAsTemplate: false
      };
    }

    return {
      categoryId: source.categoryId || '',
      title: source.description || source.name || '',
      quantity: extractPoundsValue(source.quantity),
      storage: source?.storage || 'Refrigerated',
      pickupDate: dateByOffset(source?.pickupDayOffset || 0),
      pickupTimeSlot: normalizeTwoHourWindow(source?.pickupTimeSlot || source?.pickupWindow),
      pickupLocation: source?.pickupLocation || '',
      notes: source?.notes || '',
      saveAsTemplate: false
    };
  }

  let draft = $state(makeDraft(null));
  let selectedTemplateId = $state(null);
  let templateName = $state('');
  let validationError = $state('');

  $effect(() => {
    draft = makeDraft(template);
    selectedTemplateId = mode === 'post' ? template?.id || null : null;
    templateName = mode === 'edit-template' ? template?.name || '' : '';
    validationError = '';
  });

  let categoryLabel = $derived(
    CATEGORIES.find((category) => category.id === draft.categoryId)?.label || 'Mixed Produce'
  );

  function handleKeydown(event) {
    if (event.key === 'Escape') onCancel();
  }

  function handleBackdropClick(event) {
    if (event.target === event.currentTarget) onCancel();
  }

  function handleSubmit(event) {
    event.preventDefault();
    const title = draft.title.trim();
    const rawQuantity =
      draft.quantity === '' || draft.quantity === null || draft.quantity === undefined
        ? ''
        : String(draft.quantity).trim();
    const numericQuantity = Number(rawQuantity);
    const pickupDateLabel = formatPickupDate(draft.pickupDate);
    const pickupWindow = `${pickupDateLabel}, ${draft.pickupTimeSlot}`;
    const pickupSlots = splitWindowIntoHalfHourSlots(draft.pickupTimeSlot);
    const pickupLocation = draft.pickupLocation.trim();
    const trimmedTemplateName = templateName.trim();

    if (
      !draft.categoryId ||
      !title ||
      !rawQuantity ||
      !Number.isFinite(numericQuantity) ||
      numericQuantity <= 0 ||
      !draft.pickupDate ||
      !draft.pickupTimeSlot ||
      !pickupLocation ||
      (mode !== 'post' && !trimmedTemplateName)
    ) {
      validationError = 'Complete all required fields with a valid weight in lbs.';
      return;
    }

    const normalizedWeight = Math.round(numericQuantity * 100) / 100;
    const quantity = `${normalizedWeight} lbs`;

    const formData = {
      categoryId: draft.categoryId,
      categoryLabel,
      description: title,
      quantity,
      quantityLbs: normalizedWeight,
      storage: draft.storage,
      pickupDate: draft.pickupDate,
      pickupDateLabel,
      pickupTimeSlot: draft.pickupTimeSlot,
      pickupWindow,
      pickupSlots,
      pickupLocation,
      notes: draft.notes.trim()
    };

    if (mode === 'create-template' || mode === 'edit-template') {
      onSaveTemplate({
        ...formData,
        name: trimmedTemplateName,
        templateId: template?.id || null
      });
      return;
    }

    onPublish({
      ...draft,
      ...formData,
      title: `${quantity}. ${title}`,
      templateId: selectedTemplateId,
      templateName: trimmedTemplateName
    });
  }

  function chooseTemplate(id) {
    if (selectedTemplateId === id) {
      draft = makeDraft(null);
      selectedTemplateId = null;
      templateName = '';
      validationError = '';
      return;
    }

    const selectedTemplate = templates.find((item) => item.id === id);
    if (!selectedTemplate) return;
    draft = makeDraft(selectedTemplate);
    selectedTemplateId = selectedTemplate.id;
    templateName = selectedTemplate.name;
  }
</script>

<svelte:window onkeydown={handleKeydown} />

<div class="modal-backdrop" role="presentation" onclick={handleBackdropClick}>
  <div class="post-modal" role="dialog" aria-modal="true" aria-labelledby="post-modal-title">
    <header class="modal-header">
      <h2 id="post-modal-title">
        {mode === 'post'
          ? 'Post Surplus Food'
          : mode === 'edit-template'
            ? 'Edit Listing Template'
            : 'New Listing Template'}
      </h2>
      <div class="modal-close">
        <button type="button" aria-label="Close post dialog" onclick={onCancel}>✕</button>
      </div>
    </header>

    <form class="modal-content" onsubmit={handleSubmit}>
      {#if mode === 'post' && templates.length > 0}
        <fieldset class="template-options">
          <legend>AUTO-FILL FROM TEMPLATE</legend>
          <div>
            {#each templates as savedTemplate (savedTemplate.id)}
              <button
                type="button"
                class:chosen={selectedTemplateId === savedTemplate.id}
                aria-pressed={selectedTemplateId === savedTemplate.id}
                onclick={() => chooseTemplate(savedTemplate.id)}
              >
                {savedTemplate.name}
              </button>
            {/each}
          </div>
        </fieldset>
      {/if}

      {#if mode !== 'post'}
        <label>
          <span>TEMPLATE NAME <em>*</em></span>
          <input bind:value={templateName} required maxlength="60" placeholder="e.g. End-of-Day Bread" />
        </label>
      {/if}

      <fieldset class="category-options">
        <legend>FOOD / PRODUCE MATCH TAG <span>*</span></legend>
        <div class="category-tags">
          {#each CATEGORIES as category (category.id)}
            <button
              type="button"
              class:selected={draft.categoryId === category.id}
              aria-pressed={draft.categoryId === category.id}
              onclick={() => (draft.categoryId = category.id)}
            >
              {category.label}
            </button>
          {/each}
        </div>
      </fieldset>

      <div class="field-grid description-grid">
        <label>
          <span>ITEM DESCRIPTION <em>*</em></span>
          <input bind:value={draft.title} required maxlength="100" placeholder="e.g. Mixed Seasonal Produce" />
        </label>
        <label>
          <span>QUANTITY <em>*</em></span>
          <div class="quantity-field">
            <input
              type="number"
              bind:value={draft.quantity}
              min="0.5"
              step="any"
              required
              placeholder="5"
              aria-label="Quantity in lbs"
            />
            <span class="quantity-unit">lbs</span>
          </div>
        </label>
      </div>

      <div class="field-grid schedule-grid">
        <label>
          <span>PICKUP DATE <em>*</em></span>
          <input
            type="date"
            bind:value={draft.pickupDate}
            min={dateByOffset(0)}
            required
          />
        </label>
        <label>
          <span>PICKUP TIMESLOT (2-HR WINDOW) <em>*</em></span>
          <select bind:value={draft.pickupTimeSlot} required>
            {#each TWO_HOUR_WINDOWS as slot (slot)}
              <option value={slot}>{slot}</option>
            {/each}
          </select>
        </label>
      </div>
      <p class="window-hint">Nonprofits can choose any 30-minute slot within this 2-hour window.</p>

      <div class="field-grid pickup-grid">
        <label>
          <span>HANDLING / STORAGE <em>*</em></span>
          <select bind:value={draft.storage}>
            <option>Dry / Cool</option>
            <option>Refrigerated</option>
            <option>Frozen</option>
          </select>
        </label>
        <label>
          <span>PICKUP LOCATION <em>*</em></span>
          <input bind:value={draft.pickupLocation} required maxlength="80" placeholder="e.g. Back Door" />
        </label>
      </div>

      <label class="notes-field">
        <span>OPTIONAL NOTES (PACKAGING / ALLERGENS)</span>
        <input bind:value={draft.notes} maxlength="140" placeholder="2 stackable crates • Washed and ready for distribution" />
      </label>

      {#if mode === 'post' && !selectedTemplateId}
        <label class="save-template">
          <input type="checkbox" bind:checked={draft.saveAsTemplate} />
          <span>Also save as a reusable template</span>
        </label>
      {/if}

      {#if validationError}
        <p class="validation-error" role="alert">{validationError}</p>
      {/if}

      <footer class="modal-actions">
        <button class="cancel-button" type="button" onclick={onCancel}>Cancel</button>
        <button class="publish-button" type="submit">
          {mode === 'post' ? 'Publish Surplus Listing' : 'Save Template'}
        </button>
      </footer>
    </form>
  </div>
</div>

<style>
  .modal-backdrop {
    position: fixed;
    inset: 0;
    z-index: 80;
    padding: 20px;
    background: rgba(28, 25, 23, 0.48);
    display: grid;
    place-items: center;
    overflow-y: auto;
  }

  .post-modal {
    width: min(100%, 460px);
    max-height: calc(100vh - 32px);
    overflow: hidden;
    border: 1px solid #E7E5E4;
    border-radius: 16px;
    background: #FFFFFF;
    box-shadow: 0 12px 32px rgba(27, 67, 50, 0.16);
    display: flex;
    flex-direction: column;
  }

  .modal-header {
    min-height: 54px;
    padding: 12px 21px;
    background: #1B4332;
    color: #FFFFFF;
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  .modal-header h2 { margin: 0; font-size: 16px; }
  .modal-close { display: flex; align-items: center; }
  .modal-header button { padding: 4px; border: 0; background: transparent; color: #95D5B2; font-weight: 700; }

  .modal-content {
    min-height: 0;
    padding: 18px 21px;
    display: grid;
    gap: 13px;
    overflow-y: auto;
  }
  fieldset { min-width: 0; margin: 0; padding: 0; border: 0; }
  legend, label > span {
    display: block;
    margin-bottom: 6px;
    color: #44403C;
    font-size: 10px;
    font-weight: 700;
    letter-spacing: 0.02em;
  }
  legend span,
  label > span em { color: #B91C1C; font-style: normal; }

  .template-options > div { display: flex; flex-wrap: wrap; gap: 8px; }
  .template-options button {
    min-height: 28px;
    padding: 5px 12px;
    border: 1px solid #D6D3D1;
    border-radius: 999px;
    background: #FAF8F5;
    color: #44403C;
    font-size: 10px;
    font-weight: 700;
  }
  .template-options button.chosen { border-color: #2D6A4F; background: #D8F3DC; color: #1B4332; }

  .category-tags { display: flex; flex-wrap: wrap; gap: 6px; }
  .category-tags button {
    min-height: 28px;
    padding: 5px 10px;
    border: 1px solid #D6D3D1;
    border-radius: 999px;
    background: #FAF8F5;
    color: #57534E;
    font-size: 10px;
  }
  .category-tags button.selected { border: 1.4px solid #2D6A4F; background: #D8F3DC; color: #1B4332; font-weight: 700; }

  .field-grid { display: grid; gap: 10px; }
  .description-grid { grid-template-columns: minmax(0, 1fr) 128px; }
  .schedule-grid { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); }
  .window-hint { margin: -7px 0 0; color: #57534E; font-size: 10.5px; }
  .pickup-grid { grid-template-columns: 125px minmax(0, 1fr); }
  label { min-width: 0; }
  input:not([type="checkbox"]), select {
    width: 100%;
    min-height: 35px;
    padding: 7px 10px;
    border: 1px solid #D6D3D1;
    border-radius: 8px;
    background: #FAF8F5;
    color: #1C1917;
    font-size: 11px;
  }
  input:focus, select:focus { outline: 2px solid rgba(45, 106, 79, 0.22); border-color: #2D6A4F; }
  .quantity-field {
    display: flex;
    align-items: stretch;
    min-height: 35px;
    border: 1px solid #D6D3D1;
    border-radius: 8px;
    background: #FAF8F5;
    overflow: hidden;
  }
  .quantity-field:focus-within {
    outline: 2px solid rgba(45, 106, 79, 0.22);
    border-color: #2D6A4F;
  }
  .quantity-field input[type="number"] {
    flex: 1;
    min-width: 0;
    border: 0;
    border-radius: 0;
    background: transparent;
  }
  .quantity-field input[type="number"]:focus {
    outline: none;
  }
  .quantity-unit {
    display: inline-flex;
    align-items: center;
    padding: 0 10px;
    border-left: 1px solid #D6D3D1;
    background: #EFECE6;
    color: #44403C;
    font-size: 11px;
    font-weight: 700;
    user-select: none;
  }
  .save-template { display: flex; align-items: center; gap: 8px; color: #44403C; font-size: 11px; }
  .save-template span { margin: 0; font-size: 11px; font-weight: 400; letter-spacing: 0; }
  .save-template input { width: 16px; height: 16px; accent-color: #1B4332; }
  .validation-error { margin: -4px 0 0; color: #B91C1C; font-size: 11px; }
  .modal-actions { display: grid; grid-template-columns: 110px minmax(0, 1fr); gap: 12px; }
  .modal-actions button { min-height: 36px; border: 0; border-radius: 8px; font-size: 12px; font-weight: 700; }
  .cancel-button { background: #F5F5F4; color: #57534E; }
  .publish-button { background: #1B4332; color: #FFFFFF; }
  @media (max-width: 440px) {
    .modal-backdrop { padding: 10px; }
    .modal-content { padding: 16px; }
    .description-grid { grid-template-columns: 1fr; }
    .schedule-grid { grid-template-columns: 1fr; }
    .pickup-grid { grid-template-columns: 1fr; }
  }
</style>
