/**
 * Smallest seeded prototype dataset needed to test Home, Nonprofit views,
 * needs-based matching, and the Claim & Schedule Pickup flow.
 */

export const PRODUCE_CATEGORIES = [
  { id: 'root-veggies', label: 'Root Veggies', examples: 'Carrots, potatoes' },
  { id: 'fresh-fruit', label: 'Fresh Fruit', examples: 'Apples, oranges, pears' },
  { id: 'mixed-produce', label: 'Mixed Produce', examples: 'General assortments' },
  { id: 'leafy-greens', label: 'Leafy Greens', examples: 'Lettuce, spinach, kale' },
  { id: 'peppers-tomatoes', label: 'Peppers & Tom.', examples: 'Bell peppers, tomatoes' },
  { id: 'squash-corn', label: 'Squash & Corn', examples: 'Zucchini, sweet corn' },
  { id: 'fresh-herbs', label: 'Fresh Herbs', examples: 'Basil, cilantro, mint' },
  { id: 'soft-berries', label: 'Soft Berries', examples: 'Strawberries, blueberries' }
];

export const STAPLE_OPTIONS = ['Bread', 'Canned Goods'];

export const INITIAL_PROFILE = {
  orgName: 'Chester Christian Pantry',
  pantryDay: 'Last Friday (10–20 families)',
  selectedProduce: [
    'root-veggies',
    'fresh-fruit',
    'mixed-produce',
    'leafy-greens',
    'peppers-tomatoes',
    'squash-corn'
  ],
  selectedStaples: ['Bread', 'Canned Goods'],
  customNeeds: []
};

export const INITIAL_DONATIONS = [
  {
    id: 'don-1',
    status: 'Available',
    title: '5 lbs. Mixed Seasonal Produce',
    categoryId: 'mixed-produce',
    categoryLabel: 'Mixed Produce',
    storage: 'Refrigerated',
    donorName: 'Green Valley Grocer',
    address: '204 Main St',
    distance: '3.2 mi',
    windowLabel: 'Today, 4:00–6:00 PM',
    slotDayLabel: 'TODAY',
    slots: ['4:00–4:30 PM', '4:30–5:00 PM', '5:00–5:30 PM'],
    packaging: '2 stackable crates • Side loading door',
    instructions: 'Pull up to side door; ask for Sam',
    scheduledSlot: '',
    volunteerNote: '',
    completedDate: ''
  },
  {
    id: 'don-2',
    status: 'Available',
    title: '8 lbs. Carrots & Potatoes',
    categoryId: 'root-veggies',
    categoryLabel: 'Root Veggies',
    storage: 'Dry / Cool',
    donorName: 'Corner Market',
    address: '88 Oak Ave',
    distance: '2.4 mi',
    windowLabel: 'Fri, 9:00 AM–1:00 PM',
    slotDayLabel: 'FRIDAY',
    slots: ['9:00–10:00 AM', '10:00–11:30 AM', '11:30 AM–1:00 PM'],
    packaging: 'Mesh produce bags • Easy front pickup',
    instructions: 'Ask at front register for pantry crates',
    scheduledSlot: '',
    volunteerNote: '',
    completedDate: ''
  },
  {
    id: 'don-3',
    status: 'Available',
    title: '4 lbs. Fresh Strawberries',
    categoryId: 'soft-berries',
    categoryLabel: 'Soft Berries',
    storage: 'Refrigerated',
    donorName: 'Berry Patch Farm',
    address: '410 Orchard Rd',
    distance: '4.5 mi',
    windowLabel: 'Tomorrow, 8:00–11:00 AM',
    slotDayLabel: 'TOMORROW',
    slots: ['8:00–9:00 AM', '9:00–10:00 AM', '10:00–11:00 AM'],
    packaging: '4 vented berry flats • Keep chilled',
    instructions: 'Park by barn cooler; call on arrival',
    scheduledSlot: '',
    volunteerNote: '',
    completedDate: ''
  },
  {
    id: 'don-4',
    status: 'Pickup Scheduled',
    title: '12 lbs. Assorted Sourdough & Rolls',
    categoryId: 'bread',
    categoryLabel: 'Bread',
    storage: 'Dry / Cool',
    donorName: 'Maple Street Bakery',
    address: '112 Maple St',
    distance: '1.8 mi',
    windowLabel: 'Today, 4:00–5:30 PM',
    slotDayLabel: 'TODAY',
    slots: ['4:00–4:30 PM', '4:30–5:00 PM', '5:00–5:30 PM'],
    packaging: '2 bakery boxes • Back Counter',
    instructions: 'Back Counter • Ask for bakery manager',
    scheduledSlot: 'Today, 4:30 PM',
    volunteerNote: 'Shannon arriving in blue SUV',
    completedDate: ''
  },
  {
    id: 'don-5',
    status: 'Claimed',
    title: '10 lbs. Honeycrisp Apples',
    categoryId: 'fresh-fruit',
    categoryLabel: 'Fresh Fruit',
    storage: 'Dry / Cool',
    donorName: 'Hillside Farm Market',
    address: '519 Ridge Rd',
    distance: '4.1 mi',
    windowLabel: 'Fri, 9:00 AM–12:00 PM',
    slotDayLabel: 'FRIDAY',
    slots: ['9:00–10:00 AM', '10:00–11:00 AM', '11:00 AM–12:00 PM'],
    packaging: '3 boxed flats • Freshly harvested',
    instructions: 'Check in at farm stand desk',
    scheduledSlot: '',
    volunteerNote: '',
    completedDate: ''
  },
  {
    id: 'don-6',
    status: 'Completed',
    title: '15 lbs. Fresh Bakery Bread',
    categoryId: 'bread',
    categoryLabel: 'Bread',
    storage: 'Dry / Cool',
    donorName: 'Maple Street Bakery',
    address: '112 Maple St',
    distance: '1.8 mi',
    windowLabel: 'Last Friday',
    slotDayLabel: 'COMPLETED',
    slots: [],
    packaging: '3 bakery trays',
    instructions: '',
    scheduledSlot: 'Last Friday, 4:30 PM',
    volunteerNote: '',
    completedDate: 'Last Friday'
  }
];

/**
 * Checks whether an available donation matches the nonprofit's active needs profile.
 */
export function matchesNeedsProfile(donation, profile) {
  if (profile.selectedProduce.includes(donation.categoryId)) {
    return true;
  }

  if (
    profile.selectedStaples.some(
      (staple) => staple.toLowerCase() === donation.categoryLabel.toLowerCase()
    )
  ) {
    return true;
  }

  return profile.customNeeds.some((custom) => {
    const query = custom.trim().toLowerCase();
    if (!query) return false;
    return (
      donation.categoryLabel.toLowerCase().includes(query) ||
      donation.title.toLowerCase().includes(query)
    );
  });
}

export function cloneInitialProfile() {
  return {
    ...INITIAL_PROFILE,
    selectedProduce: [...INITIAL_PROFILE.selectedProduce],
    selectedStaples: [...INITIAL_PROFILE.selectedStaples],
    customNeeds: [...INITIAL_PROFILE.customNeeds]
  };
}

export function cloneInitialDonations() {
  return INITIAL_DONATIONS.map((item) => ({
    ...item,
    slots: [...item.slots]
  }));
}
