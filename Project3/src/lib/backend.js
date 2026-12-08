import { derived, writable } from 'svelte/store';
import {
  BUSINESS_TEMPLATES,
  cloneInitialDonations,
  cloneInitialProfile
} from './mockData.js';

function createInitialData() {
  return {
    donations: cloneInitialDonations(),
    profile: cloneInitialProfile(),
    templates: BUSINESS_TEMPLATES.map((template) => ({ ...template }))
  };
}

const data = writable(createInitialData());

export const donations = derived(data, ($data) => $data.donations);
export const profile = derived(data, ($data) => $data.profile);
export const templates = derived(data, ($data) => $data.templates);

export function addDonation(donation) {
  data.update(($data) => ({
    ...$data,
    donations: [donation, ...$data.donations]
  }));
}

export function updateDonation(id, changes) {
  data.update(($data) => ({
    ...$data,
    donations: $data.donations.map((donation) =>
      donation.id === id ? { ...donation, ...changes } : donation
    )
  }));
}

export function releaseDonation(id) {
  updateDonation(id, {
    status: 'Available',
    claimedBy: '',
    claimedAt: null,
    scheduledSlot: '',
    volunteerNote: ''
  });
}

export function updateProfile(updatedProfile) {
  data.update(($data) => ({
    ...$data,
    profile: {
      ...updatedProfile,
      selectedProduce: [...updatedProfile.selectedProduce],
      selectedStaples: [...updatedProfile.selectedStaples],
      customNeeds: [...updatedProfile.customNeeds]
    }
  }));
}

export function saveTemplate(template) {
  data.update(($data) => ({
    ...$data,
    templates: $data.templates.some((item) => item.id === template.id)
      ? $data.templates.map((item) => (item.id === template.id ? template : item))
      : [...$data.templates, template]
  }));
}

export function deleteTemplate(id) {
  data.update(($data) => ({
    ...$data,
    templates: $data.templates.filter((template) => template.id !== id)
  }));
}

export function resetDemoData() {
  data.set(createInitialData());
}
