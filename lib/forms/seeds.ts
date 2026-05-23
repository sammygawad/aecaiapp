import type { FormSchema, Lookup, FieldTemplate, Field } from './types';

const uid = (p = 'f') => p + '_' + Math.random().toString(36).slice(2, 9);

function mk<T extends Partial<Field>>(f: T): Field {
  return {
    id: uid(),
    key: (f.label || 'field').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, ''),
    required: false,
    printInReport: true,
    visibleRoles: ['inspector', 'senior', 'qa', 'admin'],
    visibleDevices: ['mobile', 'tablet', 'desktop'],
    ...f,
  } as Field;
}

export const lookupSeeds: Lookup[] = [
  {
    id: 'lk_assets',
    name: 'Asset register — Hammersmith Bridge',
    description: 'All inspectable structural elements for Hammersmith Bridge',
    columns: ['asset_id', 'description', 'element_type', 'last_inspected', 'lat', 'lng'],
    primaryKey: 'asset_id',
    rows: Array.from({ length: 30 }).map((_, i) => ({
      asset_id: `HMB-${String(i + 1).padStart(3, '0')}`,
      description: ['Main span deck', 'Pier', 'Bearing', 'Abutment', 'Handrail', 'Expansion joint'][i % 6] + ' ' + (i + 1),
      element_type: ['Deck', 'Pier', 'Bearing', 'Abutment', 'Handrail', 'Joint'][i % 6],
      last_inspected: '2025-1' + ((i % 2) + 1) + '-1' + (i % 9),
      lat: String(51.488 + (i * 0.0001)),
      lng: String(-0.231 - (i * 0.0002)),
    })),
  },
  {
    id: 'lk_elements',
    name: 'Element types',
    description: 'Standard catalogue of structural element types',
    columns: ['code', 'name', 'description'],
    primaryKey: 'code',
    rows: [
      { code: 'BM', name: 'Beam', description: 'Horizontal load-carrying element' },
      { code: 'CL', name: 'Column', description: 'Vertical load-carrying element' },
      { code: 'DK', name: 'Deck', description: 'Horizontal structural surface' },
      { code: 'AB', name: 'Abutment', description: 'End support of a bridge' },
      { code: 'PR', name: 'Pier', description: 'Intermediate support' },
      { code: 'BR', name: 'Bearing', description: 'Transfers load between elements' },
      { code: 'JT', name: 'Joint', description: 'Expansion or construction joint' },
      { code: 'HR', name: 'Handrail', description: 'Pedestrian safety barrier' },
    ],
  },
];

const siteInfoFields: Field[] = [
  mk({ type: 'text', label: 'Site name', required: true }),
  mk({ type: 'gps', label: 'Site location', accuracy: 10, reacquireAfter: 120 }),
  mk({ type: 'dropdown', label: 'Weather', options: [
    { value: 'clear', label: 'Clear' },
    { value: 'overcast', label: 'Overcast' },
    { value: 'rain', label: 'Rain' },
    { value: 'windy', label: 'Windy' },
  ]}),
  mk({ type: 'number', label: 'Temperature', unit: '°C', precision: 1 }),
  mk({ type: 'text', label: 'Inspector name', required: true }),
  mk({ type: 'datetime', label: 'Inspection started', required: true }),
  mk({ type: 'text', label: 'Inspection reference', description: 'Auto-generated if blank' }),
];

const defectEntryFields: Field[] = [
  mk({ type: 'defect', label: 'Defect entry', autoRunCv: true, severityRubric: 'BD 63' }),
];

const signoffFields: Field[] = [
  mk({ type: 'multiphoto', label: 'Overall photos', maxPhotos: 12, requireGps: true, allowAnnotation: true }),
  mk({ type: 'computed', label: 'Total defects identified', content: 'Total defects: ${defect_count}' }),
  mk({ type: 'textarea', label: 'Summary observations' }),
  mk({ type: 'signature', label: 'Inspector signature', required: true }),
];

export const formSeeds: FormSchema[] = [
  {
    id: 'form_bridge_general',
    title: 'Bridge General Inspection',
    description: 'Standard DMRB general inspection — covers all major bridge elements.',
    type: 'Bridge',
    tags: ['DMRB', 'General', 'Bridge'],
    owner: 'Sarah Okonkwo',
    language: 'en-GB',
    timezone: 'Europe/London',
    status: 'Published',
    version: '1.0',
    usedIn: 87,
    updatedAt: '2026-04-30T10:12:00Z',
    pages: [
      {
        id: uid('p'),
        title: 'Site info',
        sections: [{ id: uid('s'), title: 'Site details', fields: siteInfoFields }],
      },
      {
        id: uid('p'),
        title: 'Elements',
        sections: [
          { id: uid('s'), title: 'Structural elements', aiAssist: true, fields: [
            mk({ type: 'elementblock', label: 'Bridge elements', elementTypes: ['Beam', 'Column', 'Slab', 'Abutment', 'Pier', 'Bearing', 'Joint', 'Handrail', 'Deck', 'Custom'], idPrefix: 'auto', allowCustomType: true, autoRunCv: true }),
            mk({ type: 'customobservation', label: 'Common observation — condition recorded', observationTemplate: '{element_type} {element_id} at {element_location} inspected by {inspector} on {date} at {site}; condition consistent with survey.' }),
            mk({ type: 'customobservation', label: 'Common observation — follow-up', observationTemplate: '{element_type} {element_id} requires follow-up at next inspection cycle.' }),
            mk({ type: 'customobservation', label: 'Common observation — access restricted', observationTemplate: 'Access to {element_id} restricted during this visit; partial inspection only.' }),
            mk({ type: 'customobservation', label: 'Common observation — minor defect', observationTemplate: 'Minor surface defect on {element_type} {element_id}; no immediate action.' }),
            mk({ type: 'customobservation', label: 'Common observation — standard applied', observationTemplate: '{element_id} assessed against BD 63 / CS 450 at {site}.' }),
            mk({ type: 'customobservation', label: 'Common observation — clean bill', observationTemplate: '{element_type} {element_id} inspected; no defects identified.' }),
            mk({ type: 'standards', label: 'Standards referenced', options: [
              { value: 'BD 63', label: 'BD 63 — Bridge Inspection' },
              { value: 'CS 450', label: 'CS 450 — Inspection of highway structures' },
              { value: 'CS 454', label: 'CS 454 — Assessment of highway bridges' },
            ]}),
          ]},
        ],
      },
      {
        id: uid('p'),
        title: 'Photos & sign-off',
        sections: [{ id: uid('s'), title: 'Sign-off', fields: signoffFields }],
      },
    ],
    rules: [
      { id: uid('r'), name: 'Critical defect triggers supervisor alert', enabled: true, trigger: 'submit', conditions: 'severity == Critical', actions: [{ action: 'alert', value: 'Supervisor review required' }, { action: 'email', target: 'senior@aecai' }], lastTriggered: '2 days ago' },
      { id: uid('r'), name: 'Hide beam volume when length empty', enabled: true, trigger: 'change', conditions: 'beam_length empty', actions: [{ action: 'hide', target: 'beam_volume' }] },
    ],
    versions: [
      { version: '1.0', author: 'Sarah Okonkwo', status: 'Published', at: '2026-04-30', note: 'First published version' },
      { version: '0.3', author: 'Sarah Okonkwo', status: 'Draft', at: '2026-04-28', note: 'Added deck section' },
      { version: '0.2', author: 'James Whitaker', status: 'Draft', at: '2026-04-25' },
      { version: '0.1', author: 'Sarah Okonkwo', status: 'Draft', at: '2026-04-22', note: 'Initial draft' },
    ],
    settings: {
      gpsRequired: true, captureTimestamps: true, captureDevice: true,
      photoExif: true, offlineMode: true, retentionDays: 2555,
      brandingColor: '#F2753D', editorRoles: ['senior', 'admin'], viewerRoles: ['inspector'],
      elementCentric: true,
    },
  },
  {
    id: 'form_concrete',
    title: 'Concrete Element Survey',
    description: 'Detailed survey of concrete elements with defect repeating groups.',
    type: 'Building',
    tags: ['Concrete', 'Building'],
    owner: 'Priya Ramanathan',
    language: 'en-GB',
    timezone: 'Europe/London',
    status: 'Draft',
    version: '0.4',
    usedIn: 41,
    updatedAt: '2026-05-02T14:05:00Z',
    pages: [{
      id: uid('p'), title: 'Elements',
      sections: [{ id: uid('s'), title: 'Concrete elements', aiAssist: true, fields: [
        mk({ type: 'elementblock', label: 'Concrete elements', elementTypes: ['Beam', 'Column', 'Slab', 'Pier', 'Abutment', 'Custom'], idPrefix: 'CE', allowCustomType: true, autoRunCv: true }),
        mk({ type: 'customobservation', label: 'Observation — cracking summary', observationTemplate: '{element_type} {element_id} at {element_location}: cracking recorded per CS 454.' }),
        mk({ type: 'standards', label: 'Applicable standards', options: [
          { value: 'BS EN 1990', label: 'BS EN 1990' },
          { value: 'CS 454', label: 'CS 454' },
        ]}),
        mk({ type: 'signature', label: 'Engineer signature', required: true }),
      ]}],
    }],
    rules: [
      { id: uid('r'), name: 'Require photos when defect count > 0', enabled: true, trigger: 'change', conditions: 'total_crack_count > 0', actions: [{ action: 'require', target: 'overall_photos' }] },
    ],
    versions: [
      { version: '0.4', author: 'Priya Ramanathan', status: 'Draft', at: '2026-05-02' },
      { version: '0.3', author: 'Priya Ramanathan', status: 'Draft', at: '2026-04-27' },
    ],
    settings: {
      gpsRequired: false, captureTimestamps: true, captureDevice: true,
      photoExif: true, offlineMode: true, retentionDays: 1825,
      elementCentric: true,
    },
  },
  {
    id: 'form_raac',
    title: 'Façade Inspection (RAAC check)',
    description: 'RAAC identification with conditional deep-dive investigation.',
    type: 'Building',
    tags: ['RAAC', 'Façade', 'Urgent'],
    owner: 'James Whitaker',
    language: 'en-GB',
    timezone: 'Europe/London',
    status: 'Published',
    version: '2.1',
    usedIn: 56,
    updatedAt: '2026-04-18T09:30:00Z',
    pages: [
      {
        id: uid('p'), title: 'Initial screening',
        sections: [{ id: uid('s'), title: 'RAAC screening', fields: [
          mk({ type: 'text', label: 'Building name', required: true }),
          mk({ type: 'number', label: 'Year of construction' }),
          mk({ type: 'switch', label: 'RAAC suspected', required: true }),
          mk({ type: 'multiphoto', label: 'Ceiling photos', maxPhotos: 8 }),
        ]}],
      },
      {
        id: uid('p'), title: 'RAAC investigation',
        sections: [{ id: uid('s'), title: 'Deep-dive investigation', aiAssist: true, fields: [
          mk({ type: 'number', label: 'Panel thickness', unit: 'mm' }),
          mk({ type: 'rating', label: 'Panel condition', ratingMax: 5, ratingStyle: 'stars' }),
          mk({ type: 'multiphoto', label: 'Panel close-up photos', maxPhotos: 12, allowAnnotation: true }),
          mk({ type: 'defect', label: 'Detected defects', autoRunCv: true }),
          mk({ type: 'document', label: 'Reference: IStructE RAAC guidance', mediaUrl: '/docs/istructe-raac.pdf' }),
        ]}],
      },
      {
        id: uid('p'), title: 'Sign-off',
        sections: [{ id: uid('s'), title: 'Sign-off', fields: [
          mk({ type: 'textarea', label: 'Engineer recommendations' }),
          mk({ type: 'signature', label: 'Engineer signature', required: true }),
        ]}],
      },
    ],
    rules: [
      { id: uid('r'), name: 'Skip investigation if RAAC not suspected', enabled: true, trigger: 'change', conditions: 'raac_suspected == false', actions: [{ action: 'skipto', target: 'sign_off' }] },
      { id: uid('r'), name: 'Alert on confirmed RAAC', enabled: true, trigger: 'submit', conditions: 'raac_suspected == true', actions: [{ action: 'alert', value: 'RAAC confirmed - notify estates team' }, { action: 'email', target: 'estates@aecai' }] },
      { id: uid('r'), name: 'Set recommendations required when RAAC suspected', enabled: true, trigger: 'change', conditions: 'raac_suspected == true', actions: [{ action: 'require', target: 'engineer_recommendations' }] },
    ],
    versions: [
      { version: '2.1', author: 'James Whitaker', status: 'Published', at: '2026-04-18' },
      { version: '2.0', author: 'James Whitaker', status: 'Published', at: '2026-03-02', note: 'Added RAAC-specific guidance doc' },
      { version: '1.0', author: 'Sarah Okonkwo', status: 'Published', at: '2026-01-14' },
    ],
    settings: {
      gpsRequired: true, captureTimestamps: true, captureDevice: true,
      photoExif: true, offlineMode: true, retentionDays: 2555,
    },
  },
];

export const templateSeeds: FieldTemplate[] = [
  { id: 't1', name: 'Standard site-info block', description: '8-field block: site, GPS, weather, inspector', fields: siteInfoFields.slice(0, 5) },
  { id: 't2', name: 'Defect record', description: 'Defect type, severity, photo, notes', fields: defectEntryFields },
  { id: 't3', name: 'Sign-off block', description: 'Photos, summary, signature', fields: signoffFields.slice(1) },
];
