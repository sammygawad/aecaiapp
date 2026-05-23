export type FieldType =
  | 'text' | 'textarea' | 'number' | 'currency' | 'date' | 'time' | 'datetime'
  | 'switch' | 'checkbox' | 'dropdown' | 'multiselect' | 'radio' | 'rating'
  | 'photo' | 'multiphoto' | 'video' | 'audio' | 'file' | 'gps' | 'barcode' | 'signature'
  | 'section' | 'pagebreak' | 'divider' | 'static' | 'image' | 'document'
  | 'calculation' | 'lookup' | 'computed' | 'subform' | 'repeating'
  | 'defect' | 'element' | 'elementblock' | 'customobservation' | 'standards' | 'aiassist';

export type Option = { value: string; label: string };

export interface Field {
  id: string;
  type: FieldType;
  label: string;
  key: string;
  description?: string;
  placeholder?: string;
  defaultValue?: any;
  required?: boolean;
  readOnly?: boolean;
  // Numeric
  min?: number; max?: number; step?: number; unit?: string; precision?: number;
  // Text
  minLength?: number; maxLength?: number; format?: 'free' | 'email' | 'phone' | 'url' | 'regex'; regex?: string;
  // Options
  options?: Option[];
  // Rating
  ratingMax?: 5 | 10; ratingStyle?: 'stars' | 'numeric';
  // Photo
  maxPhotos?: number; requireGps?: boolean; allowAnnotation?: boolean; minResolution?: 'any' | '1080p' | '4MP';
  // GPS
  accuracy?: number; reacquireAfter?: number;
  // Barcode
  lookupId?: string; barcodeFormat?: 'any' | 'code128' | 'qr' | 'datamatrix';
  barcodeMapping?: Record<string, string>;
  // Calculation
  formula?: string; outputType?: 'number' | 'text' | 'boolean'; hideFromInspector?: boolean;
  // Subform
  sourceFormId?: string; minReps?: number; maxReps?: number; repeatLabel?: string;
  // Section
  sectionCollapsed?: boolean;
  // Static / image / doc
  content?: string; mediaUrl?: string;
  // Defect
  autoRunCv?: boolean; severityRubric?: string;
  // Element block
  elementTypes?: string[]; idPrefix?: string; allowCustomType?: boolean;
  // Custom observation template
  observationTemplate?: string;
  // Visibility
  visibleRoles?: string[]; visibleDevices?: ('mobile' | 'tablet' | 'desktop')[];
  printInReport?: boolean; showInAudit?: boolean;
  // Help
  helpText?: string; helpImage?: string; helpVideo?: string;
  // Inline rules
  rules?: InlineRule[];
}

export interface InlineRule {
  id: string;
  when: { op: 'eq' | 'neq' | 'contains' | 'empty' | 'gt' | 'lt' | 'regex'; value?: any };
  connector?: 'and' | 'or';
  then: Array<{ action: 'show' | 'hide' | 'require' | 'unrequire' | 'enable' | 'disable' | 'setvalue' | 'skipto' | 'alert'; target?: string; value?: any }>;
}

export interface Section {
  id: string;
  title: string;
  description?: string;
  collapsed?: boolean;
  aiAssist?: boolean;
  fields: Field[];
}

export interface Page {
  id: string;
  title: string;
  sections: Section[];
}

export interface AdvancedRule {
  id: string;
  name: string;
  description?: string;
  enabled: boolean;
  trigger: 'submit' | 'change' | 'section' | 'schedule';
  conditions: string;
  actions: Array<{ action: string; target?: string; value?: any }>;
  scriptMode?: boolean;
  script?: string;
  lastTriggered?: string;
}

export interface FormSchema {
  id: string;
  title: string;
  description?: string;
  type: 'Bridge' | 'Building' | 'Tunnel' | 'Custom';
  tags: string[];
  owner: string;
  language: string;
  timezone: string;
  status: 'Draft' | 'Published' | 'Archived';
  version: string;
  pages: Page[];
  rules: AdvancedRule[];
  updatedAt: string;
  usedIn: number;
  versions: Array<{ version: string; author: string; note?: string; status: 'Draft' | 'Published'; at: string }>;
  settings: {
    gpsRequired: boolean;
    captureTimestamps: boolean;
    captureDevice: boolean;
    photoExif: boolean;
    offlineMode: boolean;
    retentionDays: number;
    publicLink?: string;
    recipients?: string[];
    reportMapping?: Record<string, string>;
    brandingColor?: string;
    editorRoles?: string[];
    viewerRoles?: string[];
    elementCentric?: boolean;
  };
}

export type ElementStatus = 'pending' | 'in_progress' | 'complete' | 'inaccessible';

export interface InspectionElement {
  id: string;
  elementType: string;
  customType?: string;
  elementId: string;
  location: string;
  dimensions: Record<string, number | string>;
  photos: string[];
  defects: Array<{ id: string; type: string; severity: 'Low' | 'Medium' | 'High' | 'Critical'; note?: string; confidence?: number; lowConfidence?: boolean }>;
  engineeringNotes: string;
  polishedNotes?: string;
  customObservations: Array<{ id: string; template: string; text: string }>;
  standards: string[];
  status: ElementStatus;
  inaccessibleReason?: string;
  createdAt: string;
  updatedAt: string;
  audit: Array<{ id: string; at: string; actor: string; action: string }>;
}

export interface Lookup {
  id: string;
  name: string;
  description?: string;
  columns: string[];
  primaryKey: string;
  rows: Record<string, string>[];
}

export interface FieldTemplate {
  id: string;
  name: string;
  description?: string;
  fields: Field[];
}
