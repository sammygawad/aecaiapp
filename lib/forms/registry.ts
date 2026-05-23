import {
  Type, AlignLeft, Hash, PoundSterling, Calendar, Clock, CalendarClock,
  ToggleRight, SquareCheck, List, ListChecks, CircleDot, Star,
  Camera, Images, Video, Mic, Paperclip, MapPin, ScanLine, PenLine,
  Heading, SeparatorHorizontal, Minus, Text as TextIcon, Image as ImageIcon, FileText,
  Calculator, Database, Tag, Layers, Repeat,
  TriangleAlert, Building2, BookOpen, Sparkles, Blocks, Quote,
  type LucideIcon,
} from 'lucide-react';
import type { FieldType } from './types';

export interface LibraryItem {
  type: FieldType;
  label: string;
  icon: LucideIcon;
  tip: string;
}

export interface LibraryCategory {
  title: string;
  items: LibraryItem[];
}

export const library: LibraryCategory[] = [
  {
    title: 'Basic input',
    items: [
      { type: 'text', label: 'Text', icon: Type, tip: 'Single line free text. Useful for short answers like inspector name.' },
      { type: 'textarea', label: 'Long text', icon: AlignLeft, tip: 'Multi-line free text for notes and observations.' },
      { type: 'number', label: 'Number', icon: Hash, tip: 'Numeric input with optional unit suffix (mm, kN, MPa).' },
      { type: 'currency', label: 'Currency', icon: PoundSterling, tip: 'Monetary amount with £ prefix.' },
      { type: 'date', label: 'Date', icon: Calendar, tip: 'Calendar picker for a date.' },
      { type: 'time', label: 'Time', icon: Clock, tip: 'Time of day.' },
      { type: 'datetime', label: 'Date + Time', icon: CalendarClock, tip: 'Combined date and time picker.' },
      { type: 'switch', label: 'Switch', icon: ToggleRight, tip: 'Yes / No / NA tri-state. Inspection forms always need NA.' },
      { type: 'checkbox', label: 'Checkbox', icon: SquareCheck, tip: 'Single boolean checkbox.' },
      { type: 'dropdown', label: 'Dropdown', icon: List, tip: 'Single-select from a list of options.' },
      { type: 'multiselect', label: 'Multi-select', icon: ListChecks, tip: 'Pick multiple values from a list.' },
      { type: 'radio', label: 'Radio group', icon: CircleDot, tip: 'Pick one of a small number of visible options.' },
      { type: 'rating', label: 'Rating', icon: Star, tip: '1-5 stars or 1-10 numeric.' },
    ],
  },
  {
    title: 'Specialised',
    items: [
      { type: 'photo', label: 'Photo capture', icon: Camera, tip: 'Single photo with optional annotation.' },
      { type: 'multiphoto', label: 'Multi-photo', icon: Images, tip: 'Gallery of photos, each annotatable.' },
      { type: 'video', label: 'Video', icon: Video, tip: 'Short video capture.' },
      { type: 'audio', label: 'Audio note', icon: Mic, tip: 'Voice memo with waveform.' },
      { type: 'file', label: 'File upload', icon: Paperclip, tip: 'Generic file attachment.' },
      { type: 'gps', label: 'GPS location', icon: MapPin, tip: 'Auto-captured location with accuracy.' },
      { type: 'barcode', label: 'Barcode / QR', icon: ScanLine, tip: 'Scans a code; optionally auto-populates from a lookup list.' },
      { type: 'signature', label: 'Signature', icon: PenLine, tip: 'Signature pad with typed name and date.' },
    ],
  },
  {
    title: 'Layout & content',
    items: [
      { type: 'section', label: 'Section header', icon: Heading, tip: 'Marks the start of a section group.' },
      { type: 'pagebreak', label: 'Page break', icon: SeparatorHorizontal, tip: 'Splits the form into a new page.' },
      { type: 'divider', label: 'Divider', icon: Minus, tip: 'Horizontal rule between fields.' },
      { type: 'static', label: 'Instruction text', icon: TextIcon, tip: 'Guidance shown to the inspector.' },
      { type: 'image', label: 'Reference image', icon: ImageIcon, tip: 'Inline diagram for reference.' },
      { type: 'document', label: 'Document viewer', icon: FileText, tip: 'Embed a PDF viewable inline.' },
    ],
  },
  {
    title: 'Advanced',
    items: [
      { type: 'calculation', label: 'Calculation', icon: Calculator, tip: 'Formula evaluated from other fields.' },
      { type: 'lookup', label: 'Lookup', icon: Database, tip: 'Dropdown sourced from a lookup list.' },
      { type: 'computed', label: 'Computed label', icon: Tag, tip: 'Read-only live summary: "Total area: ${area} m²".' },
      { type: 'subform', label: 'Sub-form', icon: Layers, tip: 'Embed a form as a repeatable group.' },
      { type: 'repeating', label: 'Repeating group', icon: Repeat, tip: 'Inline repeatable set of fields.' },
    ],
  },
  {
    title: 'AECAI specific',
    items: [
      { type: 'defect', label: 'Defect entry', icon: TriangleAlert, tip: 'Structured defect capture. Photos auto-run through CV engine.' },
      { type: 'element', label: 'Element reference', icon: Building2, tip: 'Link the form or section to a structural element.' },
      { type: 'elementblock', label: 'Element block', icon: Blocks, tip: 'Element-centric capture: type, ID, dimensions, photos, defects, notes, observations, standards.' },
      { type: 'customobservation', label: 'Custom observation', icon: Quote, tip: 'Templated observation with token interpolation: {element_type}, {element_id}, {site}, {inspector}, {date}.' },
      { type: 'standards', label: 'Standards reference', icon: BookOpen, tip: 'Select applicable standard clauses (BD 63, CS 450, etc.)' },
      { type: 'aiassist', label: 'AI assist flag', icon: Sparkles, tip: 'Marks a section for CV analysis before submission.' },
    ],
  },
];

export const allLibraryItems: LibraryItem[] = library.flatMap((c) => c.items);

export function libraryItemFor(type: FieldType): LibraryItem {
  return allLibraryItems.find((i) => i.type === type) || allLibraryItems[0];
}
