/**
 * Smallest seeded prototype dataset needed to test Home, Nonprofit views,
 * needs-based matching, and the Claim & Schedule Pickup flow.
 */

export function formatTimeMinutes(totalMinutes) {
  const hour = Math.floor(totalMinutes / 60) % 24;
  const minute = totalMinutes % 60;
  const hour12 = hour % 12 || 12;
  return `${hour12}:${String(minute).padStart(2, '0')} ${hour < 12 ? 'AM' : 'PM'}`;
}

export function formatTimeRange(startMinutes, endMinutes) {
  const start = formatTimeMinutes(startMinutes);
  const end = formatTimeMinutes(endMinutes);
  const [startTime, startPeriod] = start.split(' ');
  const [, endPeriod] = end.split(' ');
  return `${startPeriod === endPeriod ? startTime : start}–${end}`;
}

export function parseTimeToMinutes(value, fallbackPeriod = null) {
  const match = String(value || '')
    .trim()
    .match(/^(\d{1,2})(?::(\d{2}))?\s*(AM|PM)?$/i);
  if (!match) return null;

  let hour = Number(match[1]);
  const minute = Number(match[2] || '0');
  const period = (match[3] || fallbackPeriod || '').toUpperCase();

  if (period === 'PM' && hour !== 12) hour += 12;
  if (period === 'AM' && hour === 12) hour = 0;

  return hour * 60 + minute;
}

export const TWO_HOUR_WINDOWS = Array.from({ length: 21 }, (_, index) => {
  const startMinutes = 8 * 60 + index * 30;
  return formatTimeRange(startMinutes, startMinutes + 120);
});

/**
 * Splits a time range like "4:00–6:00 PM" into 30-minute pickup slots.
 */
export function splitWindowIntoHalfHourSlots(windowRange) {
  const parts = String(windowRange || '')
    .split(/[–-]/)
    .map((part) => part.trim())
    .filter(Boolean);

  if (parts.length !== 2) return [];

  const endPeriodMatch = parts[1].match(/\b(AM|PM)\b/i);
  const fallbackPeriod = endPeriodMatch ? endPeriodMatch[1].toUpperCase() : null;
  const startMinutes = parseTimeToMinutes(parts[0], fallbackPeriod);
  const endMinutes = parseTimeToMinutes(parts[1], fallbackPeriod);

  if (startMinutes === null || endMinutes === null || endMinutes <= startMinutes) {
    return [];
  }

  const slots = [];
  for (let current = startMinutes; current + 30 <= endMinutes; current += 30) {
    slots.push(formatTimeRange(current, current + 30));
  }
  return slots;
}

/**
 * Normalizes any slot or range string into a valid 2-hour window option.
 */
export function normalizeTwoHourWindow(slotOrWindow, fallback = TWO_HOUR_WINDOWS[16]) {
  if (TWO_HOUR_WINDOWS.includes(slotOrWindow)) {
    return slotOrWindow;
  }

  const parts = String(slotOrWindow || '')
    .split(/[–-]/)
    .map((part) => part.trim());
  if (parts.length < 1 || !parts[0]) return fallback;

  const endPeriodMatch = (parts[1] || parts[0]).match(/\b(AM|PM)\b/i);
  const startMinutes = parseTimeToMinutes(
    parts[0],
    endPeriodMatch ? endPeriodMatch[1].toUpperCase() : null
  );
  if (startMinutes === null) return fallback;

  const candidate = formatTimeRange(startMinutes, startMinutes + 120);
  return TWO_HOUR_WINDOWS.includes(candidate) ? candidate : fallback;
}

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
    slots: ['4:00–4:30 PM', '4:30–5:00 PM', '5:00–5:30 PM', '5:30–6:00 PM'],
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
    windowLabel: 'Fri, 9:00–11:00 AM',
    slotDayLabel: 'FRIDAY',
    slots: ['9:00–9:30 AM', '9:30–10:00 AM', '10:00–10:30 AM', '10:30–11:00 AM'],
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
    windowLabel: 'Tomorrow, 8:00–10:00 AM',
    slotDayLabel: 'TOMORROW',
    slots: ['8:00–8:30 AM', '8:30–9:00 AM', '9:00–9:30 AM', '9:30–10:00 AM'],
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
    windowLabel: 'Today, 4:00–6:00 PM',
    slotDayLabel: 'TODAY',
    slots: ['4:00–4:30 PM', '4:30–5:00 PM', '5:00–5:30 PM', '5:30–6:00 PM'],
    packaging: '2 bakery boxes • Back Counter',
    instructions: 'Back Counter • Ask for bakery manager',
    claimedBy: 'Chester Christian Pantry',
    scheduledSlot: 'Today, 4:30–5:00 PM',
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
    windowLabel: 'Fri, 9:00–11:00 AM',
    slotDayLabel: 'FRIDAY',
    slots: ['9:00–9:30 AM', '9:30–10:00 AM', '10:00–10:30 AM', '10:30–11:00 AM'],
    packaging: '3 boxed flats • Freshly harvested',
    instructions: 'Check in at farm stand desk',
    claimedBy: 'Chester Christian Pantry',
    claimedAt: Date.now(),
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
    claimedBy: 'Chester Christian Pantry',
    scheduledSlot: 'Last Friday, 4:30 PM',
    volunteerNote: '',
    completedDate: 'Last Friday'
  },
  {
    id: 'don-7',
    status: 'Available',
    title: '5 lbs. Mixed Café Produce',
    categoryId: 'mixed-produce',
    categoryLabel: 'Mixed Produce',
    storage: 'Refrigerated',
    donorName: 'Maple Street Bakery',
    address: '112 Maple St',
    distance: '1.8 mi',
    windowLabel: 'Tomorrow, 9:00–11:00 AM',
    slotDayLabel: 'TOMORROW',
    slots: ['9:00–9:30 AM', '9:30–10:00 AM', '10:00–10:30 AM', '10:30–11:00 AM'],
    packaging: '2 stackable crates',
    instructions: 'Back Door',
    scheduledSlot: '',
    volunteerNote: '',
    completedDate: ''
  },
  {
    id: 'don-8',
    status: 'Collected',
    title: '8 lbs. Packaged Sandwiches',
    categoryId: 'prepared-food',
    categoryLabel: 'Prepared Food',
    storage: 'Refrigerated',
    donorName: 'Maple Street Bakery',
    address: '112 Maple St',
    distance: '1.8 mi',
    windowLabel: 'Today, 1:00–2:00 PM',
    slotDayLabel: 'TODAY',
    slots: [],
    packaging: 'Wrapped grab-and-go boxes',
    instructions: 'Side Door',
    claimedBy: 'Hope Community Shelter',
    scheduledSlot: 'Today, 1:15 PM',
    volunteerNote: '',
    completedDate: ''
  }
];

export const BUSINESS_TEMPLATES = [
  {
    id: 'template-bread',
    categoryId: 'bread',
    categoryLabel: 'Bread',
    name: 'End-of-Day Bread',
    description: 'Assorted loaves & dinner rolls',
    quantity: '15 lbs',
    storage: 'Dry / Cool',
    pickupWindow: 'Today, 4:00–6:00 PM',
    pickupDayOffset: 0,
    pickupTimeSlot: '4:00–6:00 PM',
    pickupLocation: 'Back Counter',
    notes: '',
    uses: 8
  },
  {
    id: 'template-produce',
    categoryId: 'mixed-produce',
    categoryLabel: 'Mixed Produce',
    name: '5 lb Produce Box',
    description: 'Fresh surplus greens & veggies',
    quantity: '5 lbs',
    storage: 'Refrigerated',
    pickupWindow: 'Tomorrow, 9:00–11:00 AM',
    pickupDayOffset: 1,
    pickupTimeSlot: '9:00–11:00 AM',
    pickupLocation: 'Back Door',
    notes: '2 stackable crates • Washed and ready for distribution',
    uses: 5
  },
  {
    id: 'template-sandwiches',
    categoryId: 'prepared-food',
    categoryLabel: 'Prepared Food',
    name: 'Café Sandwiches',
    description: 'Wrapped grab-and-go boxes',
    quantity: '8 lbs',
    storage: 'Refrigerated',
    pickupWindow: 'Today, 5:00–7:00 PM',
    pickupDayOffset: 0,
    pickupTimeSlot: '5:00–7:00 PM',
    pickupLocation: 'Side Door',
    notes: '',
    uses: 3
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

const IMPACT_BASELINE = {
  completedCount: 11,
  totalLbs: 170,
  partners: ['Valley Food Share', 'Hope Community Shelter'],
  recent: [
    { id: 'baseline-1', title: '10 lbs. Mixed Café Produce', partner: 'Valley Food Share' }
  ]
};

const RECOGNITION_TIERS = [
  { name: 'First Rescue', min: 1 },
  { name: 'Community Contributor', min: 10 },
  { name: 'Reliable Partner', min: 15 }
];

export function parseWeightLbs(donation) {
  if (typeof donation?.quantityLbs === 'number' && Number.isFinite(donation.quantityLbs)) {
    return donation.quantityLbs;
  }

  const source = String(donation?.quantity || donation?.title || '');
  const lbsMatch = source.match(/(\d+(?:\.\d+)?)\s*(?:lbs?|pounds?)/i);
  if (lbsMatch) {
    return Number(lbsMatch[1]);
  }

  const leadingMatch = source.match(/^(\d+(?:\.\d+)?)/);
  return leadingMatch ? Number(leadingMatch[1]) : 0;
}

/**
 * Derives live Community Impact metrics, badge tier, and recent history for a business.
 */
export function computeBusinessImpact(donations = [], businessName = 'Maple Street Bakery') {
  const liveCompleted = donations
    .filter((item) => item.donorName === businessName && item.status === 'Completed')
    .sort((a, b) => (b.completedAt || 0) - (a.completedAt || 0));

  const liveLbs = liveCompleted.reduce((sum, item) => sum + parseWeightLbs(item), 0);
  const completedCount = IMPACT_BASELINE.completedCount + liveCompleted.length;
  const totalLbs = Math.round((IMPACT_BASELINE.totalLbs + liveLbs) * 100) / 100;

  const partnerSet = new Set(IMPACT_BASELINE.partners);
  for (const item of liveCompleted) {
    partnerSet.add(item.claimedBy || 'Chester Christian Pantry');
  }
  const partnerCount = partnerSet.size;

  let currentBadge = 'New Partner';
  for (const tier of RECOGNITION_TIERS) {
    if (completedCount >= tier.min) {
      currentBadge = tier.name;
    }
  }

  const nextTier = RECOGNITION_TIERS.find((tier) => completedCount < tier.min) || null;
  const remainingToNext = nextTier ? nextTier.min - completedCount : 0;
  const progressTarget = nextTier ? nextTier.min : RECOGNITION_TIERS[RECOGNITION_TIERS.length - 1].min;
  const progressPercent = Math.min(100, Math.round((completedCount / progressTarget) * 100));

  const progressSummary = nextTier
    ? `${completedCount} / ${nextTier.min} to next badge`
    : `${completedCount} / ${progressTarget} • Top tier earned!`;

  const dashboardHint = nextTier
    ? `${remainingToNext} more ${remainingToNext === 1 ? 'donation' : 'donations'} → ${nextTier.name}`
    : `${currentBadge} milestone reached!`;

  const milestones = RECOGNITION_TIERS.map((tier, index) => {
    const upperTier = RECOGNITION_TIERS[index + 1];
    const isEarned = completedCount >= tier.min;
    const isCurrent = isEarned && (!upperTier || completedCount < upperTier.min);
    const remaining = Math.max(0, tier.min - completedCount);

    let text;
    if (isCurrent) {
      text = `★ ${tier.name} (${tier.min}+ ${tier.min === 1 ? 'completed donation' : 'donations'}) — Current`;
    } else if (isEarned) {
      text = `✓ ${tier.name} (${tier.min}+ ${tier.min === 1 ? 'completed donation' : 'donations'})`;
    } else {
      text = `○ ${tier.name} (${tier.min}+ donations — ${remaining} more to earn)`;
    }

    return {
      name: tier.name,
      isEarned,
      isCurrent,
      text
    };
  });

  const recentDonations = [
    ...liveCompleted.map((item) => ({
      id: item.id,
      title: item.title,
      partner: item.claimedBy || 'Chester Christian Pantry'
    })),
    ...IMPACT_BASELINE.recent
  ].slice(0, 5);

  return {
    completedCount,
    totalLbs,
    partnerCount,
    currentBadge,
    nextTierName: nextTier?.name || null,
    remainingToNext,
    progressPercent,
    progressSummary,
    dashboardHint,
    milestones,
    recentDonations
  };
}
