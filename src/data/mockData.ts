import type {
  ActivityEntry,
  AppNotification,
  Report,
  ReportCategory,
  ReportPriority,
  ReportStatus,
  StatusHistoryEntry,
  User,
} from '@/types';

export const DEMO_BANNER = 'Demonstration data — CivicLens demo environment';

const daysAgo = (n: number, hourOffset = 0): string => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  d.setHours(9 + (hourOffset % 9), (n * 13 + hourOffset * 7) % 60, 0, 0);
  return d.toISOString();
};

const hist = (
  status: ReportStatus,
  note: string,
  updatedBy: string,
  daysBack: number
): StatusHistoryEntry => ({
  id: `h-${Math.random().toString(36).slice(2, 10)}`,
  status,
  note,
  updatedBy,
  createdAt: daysAgo(daysBack),
});

export const DEMO_USERS: User[] = [
  {
    id: 'u-citizen-1',
    name: 'Alex Morgan',
    email: 'citizen@civiclens.demo',
    role: 'citizen',
    avatar: 'AM',
    createdAt: daysAgo(120),
    accountStatus: 'active',
  },
  {
    id: 'u-citizen-2',
    name: 'Priya Raman',
    email: 'priya.raman@example.com',
    role: 'citizen',
    avatar: 'PR',
    createdAt: daysAgo(96),
    accountStatus: 'active',
  },
  {
    id: 'u-citizen-3',
    name: 'Daniel Okafor',
    email: 'daniel.okafor@example.com',
    role: 'citizen',
    avatar: 'DO',
    createdAt: daysAgo(81),
    accountStatus: 'active',
  },
  {
    id: 'u-citizen-4',
    name: 'Sofia Castillo',
    email: 'sofia.castillo@example.com',
    role: 'citizen',
    avatar: 'SC',
    createdAt: daysAgo(64),
    accountStatus: 'suspended',
  },
  {
    id: 'u-citizen-5',
    name: 'Wei Chen',
    email: 'wei.chen@example.com',
    role: 'citizen',
    avatar: 'WC',
    createdAt: daysAgo(43),
    accountStatus: 'active',
  },
  {
    id: 'u-admin-1',
    name: 'Jordan Blake',
    email: 'admin@civiclens.demo',
    role: 'authority',
    avatar: 'JB',
    createdAt: daysAgo(200),
    accountStatus: 'active',
  },
  {
    id: 'u-admin-2',
    name: 'Maria Santos',
    email: 'maria.santos@cityops.demo',
    role: 'authority',
    avatar: 'MS',
    createdAt: daysAgo(188),
    accountStatus: 'active',
  },
];

export const DEMO_REPORTS: Report[] = [
  {
    id: 'CL-1041',
    userId: 'u-citizen-1',
    title: 'Deep pothole on Northgate Ave near bus stop',
    category: 'Road Damage',
    subcategory: 'Pothole',
    description:
      'A wide pothole has opened up in the right-hand lane right before the Northgate Avenue bus stop. Several drivers have swerved into the next lane to avoid it and at least two cyclists have stumbled. It is roughly 40 cm wide and 10 cm deep and fills with water when it rains, making it hard to spot.',
    latitude: 40.7421,
    longitude: -73.9911,
    locationName: 'Northgate Avenue, Riverside District',
    imageUrls: [
      'https://images.pexels.com/photos/5688465/pexels-photo-5688465.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    ],
    priority: 'high',
    status: 'in_progress',
    aiSummary:
      'Image shows a large surface fracture with crumbling edges consistent with a pothole. Traffic-facing lane damage with medium pedestrian exposure.',
    aiConfidence: 94,
    createdAt: daysAgo(9),
    updatedAt: daysAgo(4),
    assignedDepartment: 'Roads & Transport',
    statusHistory: [
      hist('pending', 'Report submitted and awaiting triage.', 'System', 9),
      hist('under_review', 'AI triage complete. Routed to Roads & Transport for field inspection.', 'Auto-triage', 9),
      hist('in_progress', 'Field crew confirmed the pothole. Repair scheduled with asphalt gang.', 'Jordan Blake', 4),
    ],
  },
  {
    id: 'CL-1042',
    userId: 'u-citizen-2',
    title: 'Overflowing waste bins behind market lane',
    category: 'Waste Management',
    subcategory: 'Overflowing bins',
    description:
      'The communal bins behind the weekend market have not been emptied for over a week. Bags are stacked beside the bins and the smell is spreading to the shops on Market Lane. attracts pests in the evening.',
    latitude: 40.7505,
    longitude: -73.9842,
    locationName: 'Market Lane, Old Town',
    imageUrls: [
      'https://images.pexels.com/photos/26800633/pexels-photo-26800633.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    ],
    priority: 'medium',
    status: 'resolved',
    aiSummary:
      'Multiple refuse containers at capacity with spillage on public footway. Consistent with a missed collection cycle rather than illegal dumping.',
    aiConfidence: 91,
    createdAt: daysAgo(15),
    updatedAt: daysAgo(11),
    assignedDepartment: 'Waste Services',
    resolutionEvidence: {
      imageUrl:
        'https://images.pexels.com/photos/6316243/pexels-photo-6316243.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
      note: 'Bins emptied and collection schedule adjusted to twice weekly for this cluster.',
      resolvedAt: daysAgo(11),
    },
    statusHistory: [
      hist('pending', 'Report submitted and awaiting triage.', 'System', 15),
      hist('under_review', 'Assigned to Waste Services for verification.', 'Maria Santos', 14),
      hist('in_progress', 'Extra collection dispatched.', 'Maria Santos', 13),
      hist('resolved', 'Bins cleared. Schedule updated. Closing report.', 'Maria Santos', 11),
    ],
  },
  {
    id: 'CL-1043',
    userId: 'u-citizen-3',
    title: 'Streetlight out on Elmwalk for two weeks',
    category: 'Streetlight Problems',
    subcategory: 'Light not working',
    description:
      'The streetlight at the corner of Elmwalk and 4th has been out for about two weeks. The whole stretch is very dark at night and residents are avoiding the underpass path nearby.',
    latitude: 40.7388,
    longitude: -73.9773,
    locationName: 'Elmwalk & 4th Street, Greenfield',
    imageUrls: [
      'https://images.pexels.com/photos/15035607/pexels-photo-15035607.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    ],
    priority: 'medium',
    status: 'under_review',
    aiSummary:
      'Night-time capture of an unlit luminaire on a residential corridor. Neighbouring lights appear operational, suggesting a single-unit fault.',
    aiConfidence: 88,
    createdAt: daysAgo(6),
    updatedAt: daysAgo(5),
    assignedDepartment: 'Public Lighting',
    statusHistory: [
      hist('pending', 'Report submitted and awaiting triage.', 'System', 6),
      hist('under_review', 'Fault logged with the lighting network operator.', 'Auto-triage', 5),
    ],
  },
  {
    id: 'CL-1044',
    userId: 'u-citizen-1',
    title: 'Water leaking from pipe joint onto pavement',
    category: 'Water Leakage',
    subcategory: 'Supply pipe leak',
    description:
      'Clean water is constantly running out of a pipe joint and across the pavement near the pharmacy on Harbour Street. The water has been flowing for three days and is starting to pool at the kerb.',
    latitude: 40.7215,
    longitude: -73.9958,
    locationName: 'Harbour Street, Bayside',
    imageUrls: [
      'https://images.pexels.com/photos/15206136/pexels-photo-15206136.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    ],
    priority: 'high',
    status: 'in_progress',
    aiSummary:
      'Continuous discharge at a pipe joint with wet pavement spread. Estimated moderate flow; potential for surface freezing or subsurface erosion.',
    aiConfidence: 92,
    createdAt: daysAgo(3),
    updatedAt: daysAgo(2),
    assignedDepartment: 'Water & Utilities',
    statusHistory: [
      hist('pending', 'Report submitted and awaiting triage.', 'System', 3),
      hist('under_review', 'Leak classified as active supply loss.', 'Auto-triage', 3),
      hist('in_progress', 'Utilities crew on site. Isolation valve being prepared.', 'Jordan Blake', 2),
    ],
  },
  {
    id: 'CL-1045',
    userId: 'u-citizen-4',
    title: 'Cracked and sunken footpath outside school',
    category: 'Damaged Footpaths',
    subcategory: 'Sunken slab',
    description:
      'The footpath slabs outside Rosewood Primary School have sunk by several centimetres, creating an uneven step. Children walk this route every morning and a parent tripped last week.',
    latitude: 40.7612,
    longitude: -73.9605,
    locationName: 'Rosewood Primary School, Hillcrest',
    imageUrls: [
      'https://images.pexels.com/photos/15022593/pexels-photo-15022593.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    ],
    priority: 'critical',
    status: 'pending',
    aiSummary:
      'Vertical displacement between paving slabs on a school walking route. Trip hazard estimated at 40-60 mm. Elevated risk due to child pedestrian volume.',
    aiConfidence: 96,
    createdAt: daysAgo(1),
    updatedAt: daysAgo(1),
    statusHistory: [hist('pending', 'Report submitted and awaiting triage.', 'System', 1)],
  },
  {
    id: 'CL-1046',
    userId: 'u-citizen-5',
    title: 'Storm drain blocked, street floods in rain',
    category: 'Drainage Problems',
    subcategory: 'Blocked drain',
    description:
      'The storm drain at the low point of Cedar Row is completely blocked with leaves and silt. Any rain over twenty minutes floods the road to the kerb and water approaches two driveways.',
    latitude: 40.7138,
    longitude: -73.9821,
    locationName: 'Cedar Row, Bayside',
    imageUrls: [
      'https://images.pexels.com/photos/38239813/pexels-photo-38239813.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    ],
    priority: 'high',
    status: 'under_review',
    aiSummary:
      'Drain grate occluded by organic debris at a road low point. Forecast-sensitive flooding risk on a residential collector street.',
    aiConfidence: 90,
    createdAt: daysAgo(4),
    updatedAt: daysAgo(3),
    assignedDepartment: 'Drainage & Waterways',
    statusHistory: [
      hist('pending', 'Report submitted and awaiting triage.', 'System', 4),
      hist('under_review', 'Queued for the next jetting round in this district.', 'Maria Santos', 3),
    ],
  },
  {
    id: 'CL-1047',
    userId: 'u-citizen-2',
    title: 'Damaged guardrail along river walkway',
    category: 'Public Infrastructure',
    subcategory: 'Damaged guardrail',
    description:
      'A section of guardrail along the Riverbend walkway has come loose after a vehicle strike. Two posts are leaning out over the water and the rail is bowed towards the path.',
    latitude: 40.7298,
    longitude: -74.0021,
    locationName: 'Riverbend Walkway, Riverside District',
    imageUrls: [
      'https://images.pexels.com/photos/11849379/pexels-photo-11849379.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    ],
    priority: 'critical',
    status: 'in_progress',
    aiSummary:
      'Structural damage to a protective barrier adjacent to open water. Integrity of the rail line is compromised; exclusion of the section advised.',
    aiConfidence: 95,
    createdAt: daysAgo(7),
    updatedAt: daysAgo(5),
    assignedDepartment: 'Parks & Public Spaces',
    statusHistory: [
      hist('pending', 'Report submitted and awaiting triage.', 'System', 7),
      hist('under_review', 'Safety-critical. Escalated same day.', 'Jordan Blake', 7),
      hist('in_progress', 'Section barricaded. Fabricator booked for post replacement.', 'Jordan Blake', 5),
    ],
  },
  {
    id: 'CL-1048',
    userId: 'u-citizen-3',
    title: 'Missed bin collection on Rowan Close',
    category: 'Waste Management',
    subcategory: 'Missed collection',
    description:
      'Our household waste was out by 6 am but the truck skipped Rowan Close entirely. Everyone on the even side still has full bins at the kerb.',
    latitude: 40.7568,
    longitude: -73.9718,
    locationName: 'Rowan Close, Hillcrest',
    imageUrls: [
      'https://images.pexels.com/photos/39715324/pexels-photo-39715324.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    ],
    priority: 'low',
    status: 'resolved',
    aiSummary:
      'Kerbside bins awaiting collection on a residential street. Pattern consistent with a single missed property block rather than service failure.',
    aiConfidence: 85,
    createdAt: daysAgo(21),
    updatedAt: daysAgo(19),
    assignedDepartment: 'Waste Services',
    resolutionEvidence: {
      note: 'Return collection completed two days after report. Route log updated.',
      resolvedAt: daysAgo(19),
    },
    statusHistory: [
      hist('pending', 'Report submitted and awaiting triage.', 'System', 21),
      hist('under_review', 'Collection log checked; stop likely missed.', 'Maria Santos', 20),
      hist('resolved', 'Return visit completed.', 'Maria Santos', 19),
    ],
  },
  {
    id: 'CL-1049',
    userId: 'u-citizen-1',
    title: 'Faded road markings at school crossing',
    category: 'Road Damage',
    subcategory: 'Worn markings',
    description:
      'The zebra crossing markings outside Rosewood Primary have almost completely faded. Drivers no longer slow down and two parents have complained this month.',
    latitude: 40.7604,
    longitude: -73.9598,
    locationName: 'Rosewood Primary School, Hillcrest',
    imageUrls: [
      'https://images.pexels.com/photos/9963247/pexels-photo-9963247.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    ],
    priority: 'high',
    status: 'pending',
    aiSummary:
      'Pedestrian crossing markings below retro-reflectivity threshold. High-sensitivity location due to school frontage.',
    aiConfidence: 89,
    createdAt: daysAgo(2),
    updatedAt: daysAgo(2),
    statusHistory: [hist('pending', 'Report submitted and awaiting triage.', 'System', 2)],
  },
  {
    id: 'CL-1050',
    userId: 'u-citizen-5',
    title: 'Recurring water pooling at underpass entrance',
    category: 'Drainage Problems',
    subcategory: 'Standing water',
    description:
      'Every time it rains, the north entrance of the Greenfield underpass pools with water because the channel drains are silted up. Pedestrians have to step into the cycle lane to get around it.',
    latitude: 40.7462,
    longitude: -73.9648,
    locationName: 'Greenfield Underpass, Greenfield',
    imageUrls: [
      'https://images.pexels.com/photos/29333189/pexels-photo-29333189.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    ],
    priority: 'medium',
    status: 'in_progress',
    aiSummary:
      'Recurring ponding at a grade-separated entrance with silted channel drains. Conflict point with cycle lane during wet weather.',
    aiConfidence: 87,
    createdAt: daysAgo(12),
    updatedAt: daysAgo(8),
    assignedDepartment: 'Drainage & Waterways',
    statusHistory: [
      hist('pending', 'Report submitted and awaiting triage.', 'System', 12),
      hist('under_review', 'Drain survey requested for this section.', 'Maria Santos', 11),
      hist('in_progress', 'Jetting crew scheduled this week.', 'Maria Santos', 8),
    ],
  },
  {
    id: 'CL-1051',
    userId: 'u-citizen-4',
    title: 'Streetlight flickering all night on Orchard Way',
    category: 'Streetlight Problems',
    subcategory: 'Flickering light',
    description:
      'The light on Orchard Way near number 22 flickers on and off all night, which is worse than being off. It is bright enough to light up bedrooms across the street.',
    latitude: 40.7351,
    longitude: -73.9902,
    locationName: 'Orchard Way, Old Town',
    imageUrls: [
      'https://images.pexels.com/photos/11680319/pexels-photo-11680319.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    ],
    priority: 'low',
    status: 'resolved',
    aiSummary:
      'Intermittent luminaire fault, likely driver or photocell. Amenity impact at night; no safety-critical darkness.',
    aiConfidence: 83,
    createdAt: daysAgo(26),
    updatedAt: daysAgo(22),
    assignedDepartment: 'Public Lighting',
    resolutionEvidence: {
      note: 'Photocell replaced during night works. Light burns steady since.',
      resolvedAt: daysAgo(22),
    },
    statusHistory: [
      hist('pending', 'Report submitted and awaiting triage.', 'System', 26),
      hist('under_review', 'Fault ticket raised with lighting contractor.', 'Auto-triage', 25),
      hist('resolved', 'Photocell replaced. Fault cleared.', 'Jordan Blake', 22),
    ],
  },
  {
    id: 'CL-1052',
    userId: 'u-citizen-2',
    title: 'Cracked pavement slabs wobbling on Bridge Street',
    category: 'Damaged Footpaths',
    subcategory: 'Loose slabs',
    description:
      'Several pavement slabs rock badly when stepped on outside the shops on Bridge Street. After rain they squirt water at pedestrians. An elderly resident fell here last month.',
    latitude: 40.7488,
    longitude: -73.9793,
    locationName: 'Bridge Street, Old Town',
    imageUrls: [
      'https://images.pexels.com/photos/8417746/pexels-photo-8417746.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    ],
    priority: 'high',
    status: 'under_review',
    aiSummary:
      'Multiple rocking slabs on a retail frontage with ponding in the joints. Falling incident reported; priority justified.',
    aiConfidence: 93,
    createdAt: daysAgo(5),
    updatedAt: daysAgo(4),
    assignedDepartment: 'Roads & Transport',
    statusHistory: [
      hist('pending', 'Report submitted and awaiting triage.', 'System', 5),
      hist('under_review', 'Inspection booked; slabs likely to be re-bedded.', 'Auto-triage', 4),
    ],
  },
  {
    id: 'CL-1053',
    userId: 'u-citizen-3',
    title: 'Burst irrigation main flooding park pathway',
    category: 'Water Leakage',
    subcategory: 'Irrigation leak',
    description:
      'The irrigation line in Sunken Gardens Park has burst near the main path. Water has been running across the tarmac since yesterday evening and the path is now a mud slick.',
    latitude: 40.7189,
    longitude: -73.9888,
    locationName: 'Sunken Gardens Park, Greenfield',
    imageUrls: [
      'https://images.pexels.com/photos/18274115/pexels-photo-18274115.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    ],
    priority: 'medium',
    status: 'resolved',
    aiSummary:
      'Pressurised discharge from an irrigation lateral across a pedestrian path. Slip hazard contained to park area.',
    aiConfidence: 86,
    createdAt: daysAgo(18),
    updatedAt: daysAgo(16),
    assignedDepartment: 'Parks & Public Spaces',
    resolutionEvidence: {
      note: 'Isolation valve closed and lateral repaired by parks crew.',
      resolvedAt: daysAgo(16),
    },
    statusHistory: [
      hist('pending', 'Report submitted and awaiting triage.', 'System', 18),
      hist('under_review', 'Parks maintenance notified.', 'Auto-triage', 18),
      hist('in_progress', 'Water isolated pending parts.', 'Jordan Blake', 17),
      hist('resolved', 'Repair complete and path cleaned.', 'Jordan Blake', 16),
    ],
  },
  {
    id: 'CL-1054',
    userId: 'u-citizen-5',
    title: 'Dumped construction waste in alleyway',
    category: 'Waste Management',
    subcategory: 'Illegal dumping',
    description:
      'Someone has dumped bags of plasterboard, tiles and old kitchen units in the service alley behind Ash Terrace. It blocks half the alley and collection crews cannot pass.',
    latitude: 40.7245,
    longitude: -73.9725,
    locationName: 'Ash Terrace Service Alley, Old Town',
    imageUrls: [
      'https://images.pexels.com/photos/15847992/pexels-photo-15847992.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    ],
    priority: 'medium',
    status: 'rejected',
    aiSummary:
      'Bulk construction debris in a service corridor. Volume suggests vehicle-assisted dumping rather than household waste.',
    aiConfidence: 90,
    createdAt: daysAgo(14),
    updatedAt: daysAgo(12),
    assignedDepartment: 'Waste Services',
    statusHistory: [
      hist('pending', 'Report submitted and awaiting triage.', 'System', 14),
      hist('under_review', 'Location verified as private alley, outside collection scope.', 'Maria Santos', 13),
      hist(
        'rejected',
        'Rejected: the alley is privately owned. Enforcement team notified separately; clearing is the landowner\u2019s responsibility.',
        'Maria Santos',
        12
      ),
    ],
  },
  {
    id: 'CL-1055',
    userId: 'u-citizen-1',
    title: 'Series of potholes on Cedar Row between junctions',
    category: 'Road Damage',
    subcategory: 'Potholes',
    description:
      'There are at least six potholes of different sizes along Cedar Row between the Bayside junction and the level crossing. Two are deep enough to feel like hitting a kerb.',
    latitude: 40.7142,
    longitude: -73.9812,
    locationName: 'Cedar Row, Bayside',
    imageUrls: [
      'https://images.pexels.com/photos/17706118/pexels-photo-17706118.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    ],
    priority: 'high',
    status: 'under_review',
    aiSummary:
      'Multiple surface failures along a single corridor indicating localised pavement failure rather than isolated defects. Corridor assessment recommended.',
    aiConfidence: 92,
    createdAt: daysAgo(3),
    updatedAt: daysAgo(2),
    assignedDepartment: 'Roads & Transport',
    statusHistory: [
      hist('pending', 'Report submitted and awaiting triage.', 'System', 3),
      hist('under_review', 'Added to corridor inspection list for this week.', 'Auto-triage', 2),
    ],
  },
  {
    id: 'CL-1056',
    userId: 'u-citizen-4',
    title: 'Bus shelter glass shattered',
    category: 'Public Infrastructure',
    subcategory: 'Damaged shelter',
    description:
      'The glass panel on the river-side of the Riverside Lane bus shelter is shattered and has not been boarded up. There are sharp fragments at child height inside the shelter.',
    latitude: 40.7312,
    longitude: -73.9992,
    locationName: 'Riverside Lane, Riverside District',
    imageUrls: [
      'https://images.pexels.com/photos/20812917/pexels-photo-20812917.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    ],
    priority: 'critical',
    status: 'resolved',
    aiSummary:
      'Broken glazing in a passenger shelter with residual fragments on boardable surfaces. Immediate make-safe required.',
    aiConfidence: 97,
    createdAt: daysAgo(10),
    updatedAt: daysAgo(9),
    assignedDepartment: 'Parks & Public Spaces',
    resolutionEvidence: {
      imageUrl:
        'https://images.pexels.com/photos/4844009/pexels-photo-4844009.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
      note: 'Panel boarded within hours, full glazing replaced the next day.',
      resolvedAt: daysAgo(9),
    },
    statusHistory: [
      hist('pending', 'Report submitted and awaiting triage.', 'System', 10),
      hist('under_review', 'Make-safe crew dispatched.', 'Jordan Blake', 10),
      hist('in_progress', 'Boarding installed. Replacement glazing ordered.', 'Jordan Blake', 10),
      hist('resolved', 'New panel fitted and shelter cleaned.', 'Jordan Blake', 9),
    ],
  },
  {
    id: 'CL-1057',
    userId: 'u-citizen-2',
    title: 'Loose surface gravel spraying cyclists',
    category: 'Other',
    subcategory: 'Surface debris',
    description:
      'Since the drainage works on Harbour Street finished, a strip of loose gravel has been left along the cycle lane. It is spraying cyclists and one person came off on Tuesday morning.',
    latitude: 40.7223,
    longitude: -73.9945,
    locationName: 'Harbour Street, Bayside',
    imageUrls: [
      'https://images.pexels.com/photos/29102198/pexels-photo-29102198.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    ],
    priority: 'medium',
    status: 'pending',
    aiSummary:
      'Residual construction debris within an active cycle lane following works. Not classified as structural road damage.',
    aiConfidence: 81,
    createdAt: daysAgo(1),
    updatedAt: daysAgo(1),
    statusHistory: [hist('pending', 'Report submitted and awaiting triage.', 'System', 1)],
  },
  {
    id: 'CL-1058',
    userId: 'u-citizen-3',
    title: 'Streetlight pole leaning after storm',
    category: 'Streetlight Problems',
    subcategory: 'Damaged pole',
    description:
      'One of the streetlight poles on Elmwalk is leaning noticeably over the footpath after last week\u2019s storm. The base looks cracked and the pole creaks in the wind.',
    latitude: 40.7395,
    longitude: -73.9768,
    locationName: 'Elmwalk, Greenfield',
    imageUrls: [
      'https://images.pexels.com/photos/14955337/pexels-photo-14955337.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    ],
    priority: 'critical',
    status: 'in_progress',
    aiSummary:
      'Structural deviation of a lighting column over pedestrian footway with suspected base damage. Make-safe and exclusion advised.',
    aiConfidence: 96,
    createdAt: daysAgo(6),
    updatedAt: daysAgo(4),
    assignedDepartment: 'Public Lighting',
    statusHistory: [
      hist('pending', 'Report submitted and awaiting triage.', 'System', 6),
      hist('under_review', 'Column isolated electrically as a precaution.', 'Auto-triage', 6),
      hist('in_progress', 'Contractor scheduled to replace the column base.', 'Maria Santos', 4),
    ],
  },
  {
    id: 'CL-1059',
    userId: 'u-citizen-1',
    title: 'Water main leak flooding car park entrance',
    category: 'Water Leakage',
    subcategory: 'Main leak',
    description:
      'Water is bubbling up through the tarmac at the entrance of the Harbour Street car park. The flow is getting stronger and a section of the surface has started to sink.',
    latitude: 40.7208,
    longitude: -73.9966,
    locationName: 'Harbour Street Car Park, Bayside',
    imageUrls: [
      'https://images.pexels.com/photos/18312461/pexels-photo-18312461.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    ],
    priority: 'critical',
    status: 'resolved',
    aiSummary:
      'Subsurface main failure surfacing through pavement with early cavity formation. Immediate utility response indicated.',
    aiConfidence: 98,
    createdAt: daysAgo(20),
    updatedAt: daysAgo(17),
    assignedDepartment: 'Water & Utilities',
    resolutionEvidence: {
      note: 'Main isolated and repaired overnight. Surface reinstated two days later.',
      resolvedAt: daysAgo(17),
    },
    statusHistory: [
      hist('pending', 'Report submitted and awaiting triage.', 'System', 20),
      hist('under_review', 'Escalated to the utility emergency line.', 'Jordan Blake', 20),
      hist('in_progress', 'Crew on site excavating to expose the main.', 'Jordan Blake', 19),
      hist('resolved', 'Repair and reinstatement complete.', 'Jordan Blake', 17),
    ],
  },
  {
    id: 'CL-1060',
    userId: 'u-citizen-5',
    title: 'Bin store doors broken at flats on Rowan Close',
    category: 'Public Infrastructure',
    subcategory: 'Damaged access',
    description:
      'The communal bin store doors at the Rowan Close flats have come off their hinges. People are leaving bags outside the store and foxes are tearing them open overnight.',
    latitude: 40.7575,
    longitude: -73.9709,
    locationName: 'Rowan Close Flats, Hillcrest',
    imageUrls: [
      'https://images.pexels.com/photos/6316243/pexels-photo-6316243.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    ],
    priority: 'low',
    status: 'pending',
    aiSummary:
      'Damaged communal waste enclosure with associated spillage. Amenity and pest issue at residential block.',
    aiConfidence: 79,
    createdAt: daysAgo(2),
    updatedAt: daysAgo(2),
    statusHistory: [hist('pending', 'Report submitted and awaiting triage.', 'System', 2)],
  },
];

export const DEMO_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'n-1',
    userId: 'u-citizen-1',
    title: 'Your report is in progress',
    message: 'CL-1041: A repair crew has been scheduled for the pothole on Northgate Avenue.',
    type: 'status_change',
    isRead: false,
    reportId: 'CL-1041',
    createdAt: daysAgo(4, 2),
  },
  {
    id: 'n-2',
    userId: 'u-citizen-1',
    title: 'Report received',
    message: 'Thanks for reporting "Faded road markings at school crossing". Our AI analysis is complete.',
    type: 'new_report',
    isRead: false,
    reportId: 'CL-1049',
    createdAt: daysAgo(2, 1),
  },
  {
    id: 'n-3',
    userId: 'u-citizen-1',
    title: 'Water main repaired',
    message: 'CL-1059 has been marked as resolved by Water & Utilities. View the resolution evidence.',
    type: 'status_change',
    isRead: true,
    reportId: 'CL-1059',
    createdAt: daysAgo(17, 3),
  },
  {
    id: 'n-4',
    userId: 'u-citizen-1',
    title: 'Weekly summary',
    message: 'You reported 4 issues this month. 1 has already been resolved.',
    type: 'system',
    isRead: true,
    createdAt: daysAgo(6, 5),
  },
  {
    id: 'n-5',
    userId: 'u-citizen-1',
    title: 'Report updated',
    message: 'CL-1041 was assigned to Roads & Transport.',
    type: 'assignment',
    isRead: true,
    reportId: 'CL-1041',
    createdAt: daysAgo(8, 4),
  },
];

export const DEMO_ADMIN_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'an-1',
    userId: 'u-admin-1',
    title: 'Critical priority report',
    message: 'CL-1045: Sunken footpath slabs reported outside Rosewood Primary School.',
    type: 'new_report',
    isRead: false,
    reportId: 'CL-1045',
    createdAt: daysAgo(1, 2),
  },
  {
    id: 'an-2',
    userId: 'u-admin-1',
    title: 'New citizen report',
    message: 'CL-1057: Loose gravel reported in the cycle lane on Harbour Street.',
    type: 'new_report',
    isRead: false,
    reportId: 'CL-1057',
    createdAt: daysAgo(1, 6),
  },
  {
    id: 'an-3',
    userId: 'u-admin-1',
    title: 'Department assignment',
    message: 'CL-1048 was assigned to Waste Services by Maria Santos.',
    type: 'assignment',
    isRead: true,
    reportId: 'CL-1048',
    createdAt: daysAgo(20, 2),
  },
];

export const DEMO_ACTIVITY: ActivityEntry[] = [
  { id: 'a-1', message: 'Marked CL-1041 as In Progress and scheduled a repair crew', actor: 'Jordan Blake', reportId: 'CL-1041', createdAt: daysAgo(4, 1) },
  { id: 'a-2', message: 'Resolved CL-1059 after an overnight main repair', actor: 'Jordan Blake', reportId: 'CL-1059', createdAt: daysAgo(17, 2) },
  { id: 'a-3', message: 'Rejected CL-1054 — private alley outside collection scope', actor: 'Maria Santos', reportId: 'CL-1054', createdAt: daysAgo(12, 3) },
  { id: 'a-4', message: 'Resolved CL-1042 and adjusted the market lane collection schedule', actor: 'Maria Santos', reportId: 'CL-1042', createdAt: daysAgo(11, 1) },
  { id: 'a-5', message: 'Escalated CL-1047 to Parks & Public Spaces as safety-critical', actor: 'Jordan Blake', reportId: 'CL-1047', createdAt: daysAgo(7, 2) },
  { id: 'a-6', message: 'Resolved CL-1056 after replacing the shelter glazing', actor: 'Jordan Blake', reportId: 'CL-1056', createdAt: daysAgo(9, 3) },
  { id: 'a-7', message: 'Scheduled the jetting crew for CL-1050 in Greenfield', actor: 'Maria Santos', reportId: 'CL-1050', createdAt: daysAgo(8, 2) },
];

export const DEMO_STATISTICS = {
  totalIssuesReported: 12480,
  issuesResolved: 10912,
  issuesInProgress: 1187,
  activeReportingAreas: 46,
};

export const CATEGORY_COLORS: Record<ReportCategory, string> = {
  'Road Damage': '#2563EB',
  'Waste Management': '#059669',
  'Streetlight Problems': '#D97706',
  'Water Leakage': '#0EA5E9',
  'Damaged Footpaths': '#7C3AED',
  'Drainage Problems': '#DB2777',
  'Public Infrastructure': '#475569',
  Other: '#64748B',
};

export const PRIORITY_ORDER: Record<ReportPriority, number> = {
  low: 0,
  medium: 1,
  high: 2,
  critical: 3,
};
