// Work categories grouped by the skill level they usually need. Illustrative data for this demo.
export const SKILLS = [
  { key: 'Unskilled', label: 'Unskilled Work', tone: 'green', tagline: 'No formal training needed',
    description: 'Manual work that anyone can start right away. Most community projects are built on this kind of work.' },
  { key: 'Semi-skilled', label: 'Semi-skilled Work', tone: 'orange', tagline: 'Some practice or on-the-job training',
    description: 'Work that needs some practice or short training, such as stone bunding, road upkeep or nursery care.' },
  { key: 'Skilled', label: 'Skilled Work', tone: 'blue', tagline: 'A trained trade',
    description: 'Work that needs a trained trade or certificate, such as masonry, carpentry, plumbing or solar fitting.' },
];

export const workTypes = [
  { name: 'Water Conservation', skill: 'Unskilled', category: 'Environment', image: '/images/work-water.svg',
    description: 'Pond renovation, rainwater harvesting and water conservation activities.', tasks: ['Pond desilting', 'Rainwater pits', 'Farm ponds'] },
  { name: 'Tree Plantation', skill: 'Unskilled', category: 'Environment', image: '/images/work-tree.svg',
    description: 'Community plantation and green-cover improvement activities.', tasks: ['Digging pits', 'Planting saplings', 'Watering and guarding'] },
  { name: 'Land Development', skill: 'Unskilled', category: 'Development', image: '/images/work-land.svg',
    description: 'Land improvement, field preparation and community asset development.', tasks: ['Land levelling', 'Field bunds', 'Clearing stones and weeds'] },
  { name: 'Irrigation Work', skill: 'Unskilled', category: 'Water', image: '/images/work-irrigation.svg',
    description: 'Small irrigation channels and water-flow improvement activities.', tasks: ['Cleaning channels', 'Digging small canals', 'Removing silt'] },

  { name: 'Rural Road Maintenance', skill: 'Semi-skilled', category: 'Infrastructure', image: '/images/work-road.svg',
    description: 'Village connectivity, pathway repair and rural access improvements.', tasks: ['Gravel and earth filling', 'Drain clearing', 'Pathway repair'] },
  { name: 'Village Asset Work', skill: 'Semi-skilled', category: 'Infrastructure', image: '/images/work-assets.svg',
    description: 'Community facilities and village asset maintenance activities.', tasks: ['Well and platform upkeep', 'Fencing and boundaries', 'Community hall repair'] },
  { name: 'Stone Bunding & Check Dams', skill: 'Semi-skilled', category: 'Water', image: '/images/work-bunding.svg',
    description: 'Stone bunds and small check dams that slow runoff and recharge groundwater.', tasks: ['Stacking stone bunds', 'Contour trenches', 'Gully plugging'] },
  { name: 'Nursery Management', skill: 'Semi-skilled', category: 'Environment', image: '/images/work-nursery.svg',
    description: 'Raising saplings for community plantation drives.', tasks: ['Seedling beds', 'Potting and watering', 'Sapling care'] },

  { name: 'Masonry & Construction', skill: 'Skilled', category: 'Infrastructure', image: '/images/work-masonry.svg',
    description: 'Brick and stone work for community buildings and boundary walls.', tasks: ['Brick and stone walling', 'Plastering', 'Foundation work'] },
  { name: 'Carpentry & Repairs', skill: 'Skilled', category: 'Infrastructure', image: '/images/work-carpentry.svg',
    description: 'Doors, frames and furniture for schools, halls and anganwadi centres.', tasks: ['Doors and frames', 'Furniture repair', 'Shuttering'] },
  { name: 'Solar Lighting Installation', skill: 'Skilled', category: 'Energy', image: '/images/work-solar.svg',
    description: 'Installing and servicing solar street lights for village lanes.', tasks: ['Mounting panels', 'Wiring street lights', 'Battery checks'] },
  { name: 'Hand-pump & Plumbing Repair', skill: 'Skilled', category: 'Water', image: '/images/work-pump.svg',
    description: 'Keeping drinking-water points working for the whole village.', tasks: ['Hand-pump servicing', 'Pipe fitting', 'Leak repair'] },
];

export const workTypeNames = new Set(workTypes.map((w) => w.name));
