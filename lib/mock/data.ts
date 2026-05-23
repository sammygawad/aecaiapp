export type SeverityLevel = 'Low' | 'Medium' | 'High' | 'Critical';
export type DefectType = 'Cracking' | 'Spalling' | 'Delamination' | 'Exposed reinforcement' | 'Staining';
export type InspectionStatus = 'Assigned' | 'In Progress' | 'Completed' | 'In Review' | 'Signed Off';
export type ReportStatus = 'Draft' | 'In Review' | 'Approved' | 'Published';
export type TeamStatus = 'Available' | 'Busy' | 'Offline';

export const sites = [
  { id: 's1', name: 'Hammersmith Bridge', lat: 51.488, lng: -0.231, region: 'London' },
  { id: 's2', name: 'Tower Wharf', lat: 51.505, lng: -0.076, region: 'London' },
  { id: 's3', name: 'Salford Quays Footbridge', lat: 53.474, lng: -2.293, region: 'Manchester' },
  { id: 's4', name: 'Cardiff Bay Underpass', lat: 51.463, lng: -3.164, region: 'Cardiff' },
  { id: 's5', name: 'Belfast A12 Overpass', lat: 54.597, lng: -5.930, region: 'Belfast' },
  { id: 's6', name: 'Edinburgh Forth Approach', lat: 55.999, lng: -3.406, region: 'Edinburgh' },
  { id: 's7', name: 'Birmingham Bullring Walkway', lat: 52.478, lng: -1.894, region: 'Birmingham' },
  { id: 's8', name: 'Manchester Mancunian Way', lat: 53.472, lng: -2.241, region: 'Manchester' },
  { id: 's9', name: 'Newcastle Tyne Bridge Approach', lat: 54.968, lng: -1.606, region: 'Newcastle' },
  { id: 's10', name: 'Leeds A1(M) Viaduct', lat: 53.801, lng: -1.549, region: 'Leeds' },
  { id: 's11', name: 'Bristol Temple Meads Canopy', lat: 51.449, lng: -2.581, region: 'Bristol' },
  { id: 's12', name: 'Glasgow M8 Deck', lat: 55.864, lng: -4.259, region: 'Glasgow' },
];

export const teams = [
  { id: 't1', name: 'North-West Inspection Crew', members: 4, status: 'Busy' as TeamStatus, region: 'Manchester' },
  { id: 't2', name: 'Greater London Inspection', members: 5, status: 'Available' as TeamStatus, region: 'London' },
  { id: 't3', name: 'Midlands Bridges', members: 3, status: 'Busy' as TeamStatus, region: 'Birmingham' },
  { id: 't4', name: 'Scotland Structures', members: 4, status: 'Available' as TeamStatus, region: 'Edinburgh' },
  { id: 't5', name: 'Welsh Crossings Team', members: 3, status: 'Available' as TeamStatus, region: 'Cardiff' },
  { id: 't6', name: 'Northern Ireland Crew', members: 2, status: 'Offline' as TeamStatus, region: 'Belfast' },
  { id: 't7', name: 'South-West Structures', members: 4, status: 'Available' as TeamStatus, region: 'Bristol' },
  { id: 't8', name: 'Yorkshire Viaducts', members: 3, status: 'Busy' as TeamStatus, region: 'Leeds' },
  { id: 't9', name: 'Tyne & Wear Team', members: 3, status: 'Available' as TeamStatus, region: 'Newcastle' },
  { id: 't10', name: 'Central London Facades', members: 4, status: 'Offline' as TeamStatus, region: 'London' },
];

export const users = [
  { id: 'u1', name: 'Sarah Okonkwo', role: 'QA Lead', initials: 'SO' },
  { id: 'u2', name: 'James Whitaker', role: 'Senior Engineer', initials: 'JW' },
  { id: 'u3', name: 'Priya Ramanathan', role: 'Chartered Engineer', initials: 'PR' },
  { id: 'u4', name: 'Liam O’Connell', role: 'Inspector', initials: 'LO' },
  { id: 'u5', name: 'Nadia Farouk', role: 'Inspector', initials: 'NF' },
  { id: 'u6', name: 'Thomas Ashby', role: 'Director', initials: 'TA' },
  { id: 'u7', name: 'Elena Marchetti', role: 'Admin', initials: 'EM' },
  { id: 'u8', name: 'Daniel Kowalski', role: 'Senior Engineer', initials: 'DK' },
];

export const forms = [
  { id: 'f1', title: 'Bridge General Inspection', type: 'Bridge', status: 'Published', fields: 24, usedIn: 87, updated: '2 days ago' },
  { id: 'f2', title: 'Bridge Principal Inspection', type: 'Bridge', status: 'Published', fields: 42, usedIn: 34, updated: '1 week ago' },
  { id: 'f3', title: 'Building Façade Survey', type: 'Building', status: 'Published', fields: 18, usedIn: 56, updated: '3 days ago' },
  { id: 'f4', title: 'Concrete Element Survey', type: 'Bridge', status: 'Published', fields: 16, usedIn: 41, updated: '5 days ago' },
  { id: 'f5', title: 'Tunnel Lining Inspection', type: 'Tunnel', status: 'Draft', fields: 22, usedIn: 0, updated: 'just now' },
  { id: 'f6', title: 'Retaining Wall Survey', type: 'Custom', status: 'Published', fields: 14, usedIn: 12, updated: '2 weeks ago' },
  { id: 'f7', title: 'Car Park Deck', type: 'Building', status: 'Archived', fields: 20, usedIn: 8, updated: '1 month ago' },
  { id: 'f8', title: 'Custom (blank)', type: 'Custom', status: 'Draft', fields: 0, usedIn: 0, updated: 'just now' },
];

function pick<T>(arr: T[], i: number): T { return arr[i % arr.length]; }

export const defects = Array.from({ length: 64 }).map((_, i) => {
  const types: DefectType[] = ['Cracking', 'Spalling', 'Delamination', 'Exposed reinforcement', 'Staining'];
  const severities: SeverityLevel[] = ['Low', 'Medium', 'High', 'Critical'];
  const severity = severities[[0,1,1,2,2,2,3][i % 7]];
  return {
    id: `D-${1000 + i}`,
    type: types[i % types.length],
    site: pick(sites, i).name,
    siteId: pick(sites, i).id,
    severity,
    ageDays: (i * 3) % 21 + 1,
    engineer: pick(users, i + 2).name,
    confidence: 72 + ((i * 7) % 26),
    status: i % 5 === 0 ? 'Resolved' : 'Open',
  };
});

export const inspections = Array.from({ length: 30 }).map((_, i) => {
  const statuses: InspectionStatus[] = ['Assigned', 'In Progress', 'Completed', 'In Review', 'Signed Off'];
  const priorities: SeverityLevel[] = ['Low', 'Medium', 'High', 'Critical'];
  return {
    id: `INS-${2000 + i}`,
    title: `${pick(forms, i).title}`,
    site: pick(sites, i).name,
    siteId: pick(sites, i).id,
    team: pick(teams, i).name,
    teamId: pick(teams, i).id,
    status: statuses[i % statuses.length],
    priority: priorities[i % priorities.length],
    dueInDays: (i % 9) - 2,
    progress: [0, 0, 35, 72, 100, 100][i % 6],
  };
});

export const reports = Array.from({ length: 25 }).map((_, i) => {
  const statuses: ReportStatus[] = ['Draft', 'In Review', 'Approved', 'Published'];
  const types = ['Inspection', 'Compliance', 'Audit', 'Defect'];
  return {
    id: `R-${3000 + i}`,
    title: `${pick(sites, i).name} — ${pick(forms, i).title}`,
    type: types[i % types.length],
    site: pick(sites, i).name,
    author: pick(users, i).name,
    generatedDays: i,
    status: statuses[i % statuses.length],
  };
});

export const auditEvents = Array.from({ length: 60 }).map((_, i) => ({
  id: `A-${4000 + i}`,
  actor: pick(users, i).name,
  action: ['Created inspection', 'Edited report', 'Approved report', 'Rejected finding', 'Uploaded photo', 'AI detection ran', 'Signed off'][i % 7],
  target: pick(inspections, i).id,
  site: pick(sites, i).name,
  minutesAgo: i * 17,
}));

export const notifications = [
  { id: 'n1', type: 'AI', title: '3 new critical defects', body: 'Hammersmith Bridge — critical cracking detected on pier 3.', unread: true, minutesAgo: 12 },
  { id: 'n2', type: 'Mentions', title: '@PriyaRamanathan mentioned you', body: '"Please review the sign-off packet for INS-2012."', unread: true, minutesAgo: 34 },
  { id: 'n3', type: 'System', title: 'Model v4.2 deployed', body: 'Defect detection model updated with improved spalling recall.', unread: true, minutesAgo: 120 },
  { id: 'n4', type: 'AI', title: 'Auto-draft ready', body: 'Report R-3007 first draft is ready for engineer review.', unread: false, minutesAgo: 180 },
  { id: 'n5', type: 'System', title: 'Inspection overdue', body: 'INS-2004 at Cardiff Bay Underpass is 1 day overdue.', unread: false, minutesAgo: 300 },
  { id: 'n6', type: 'Mentions', title: 'Thomas Ashby commented', body: '"Let\'s prioritise the Belfast A12 report this week."', unread: false, minutesAgo: 900 },
];

export const activitySeries = Array.from({ length: 14 }).map((_, i) => ({
  day: `D${i + 1}`,
  current: 8 + Math.round(Math.sin(i / 2) * 4 + i / 2),
  previous: 6 + Math.round(Math.cos(i / 2.5) * 3 + i / 3),
}));

export const severitySeries = sites.slice(0, 8).map((s, i) => ({
  site: s.name.split(' ')[0],
  Cosmetic: 4 + (i % 3),
  Minor: 6 + (i % 4),
  Moderate: 3 + (i % 3),
  Major: 1 + (i % 2),
  Critical: i % 3 === 0 ? 2 : 0,
}));
