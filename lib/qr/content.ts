export type ContentType = 'text' | 'url' | 'wifi' | 'contact' | 'email' | 'sms' | 'phone';

export const CONTENT_TYPES: { value: ContentType; label: string }[] = [
  { value: 'text', label: 'Text' },
  { value: 'url', label: 'URL' },
  { value: 'wifi', label: 'Wi-Fi' },
  { value: 'contact', label: 'Contact' },
  { value: 'email', label: 'Email' },
  { value: 'sms', label: 'SMS' },
  { value: 'phone', label: 'Phone' },
];

export type WifiEncryption = 'WPA' | 'WEP' | 'nopass';

export const WIFI_ENCRYPTION_OPTIONS: { value: WifiEncryption; label: string }[] = [
  { value: 'WPA', label: 'WPA/WPA2' },
  { value: 'WEP', label: 'WEP' },
  { value: 'nopass', label: 'None' },
];

export interface TextFields {
  value: string;
}
export interface UrlFields {
  url: string;
}
export interface WifiFields {
  ssid: string;
  password: string;
  encryption: WifiEncryption;
  hidden: boolean;
}
export interface ContactFields {
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  organization: string;
  url: string;
}
export interface EmailFields {
  to: string;
  subject: string;
  body: string;
}
export interface SmsFields {
  phone: string;
  message: string;
}
export interface PhoneFields {
  phone: string;
}

export type ContentFields = {
  text: TextFields;
  url: UrlFields;
  wifi: WifiFields;
  contact: ContactFields;
  email: EmailFields;
  sms: SmsFields;
  phone: PhoneFields;
};

export const DEFAULT_FIELDS: ContentFields = {
  text: { value: '' },
  url: { url: '' },
  wifi: { ssid: '', password: '', encryption: 'WPA', hidden: false },
  contact: { firstName: '', lastName: '', phone: '', email: '', organization: '', url: '' },
  email: { to: '', subject: '', body: '' },
  sms: { phone: '', message: '' },
  phone: { phone: '' },
};

function escapeWifi(value: string): string {
  return value.replace(/([\\;,:"])/g, '\\$1');
}

export function buildPayload<T extends ContentType>(type: T, fields: ContentFields[T]): string {
  switch (type) {
    case 'text':
      return (fields as TextFields).value;

    case 'url': {
      const url = (fields as UrlFields).url.trim();
      if (!url) return '';
      return /^[a-z][a-z0-9+.-]*:/i.test(url) ? url : `https://${url}`;
    }

    case 'wifi': {
      const f = fields as WifiFields;
      if (!f.ssid.trim()) return '';
      const password = f.encryption === 'nopass' ? '' : escapeWifi(f.password);
      return `WIFI:T:${f.encryption};S:${escapeWifi(f.ssid)};P:${password};H:${f.hidden ? 'true' : 'false'};;`;
    }

    case 'contact': {
      const f = fields as ContactFields;
      if (!f.firstName.trim() && !f.lastName.trim()) return '';
      const lines = [
        'BEGIN:VCARD',
        'VERSION:3.0',
        `N:${f.lastName};${f.firstName};;;`,
        `FN:${[f.firstName, f.lastName].filter(Boolean).join(' ')}`,
      ];
      if (f.organization.trim()) lines.push(`ORG:${f.organization}`);
      if (f.phone.trim()) lines.push(`TEL:${f.phone}`);
      if (f.email.trim()) lines.push(`EMAIL:${f.email}`);
      if (f.url.trim()) lines.push(`URL:${f.url}`);
      lines.push('END:VCARD');
      return lines.join('\n');
    }

    case 'email': {
      const f = fields as EmailFields;
      if (!f.to.trim()) return '';
      const params: string[] = [];
      if (f.subject.trim()) params.push(`subject=${encodeURIComponent(f.subject)}`);
      if (f.body.trim()) params.push(`body=${encodeURIComponent(f.body)}`);
      return `mailto:${f.to}${params.length ? `?${params.join('&')}` : ''}`;
    }

    case 'sms': {
      const f = fields as SmsFields;
      if (!f.phone.trim()) return '';
      return `SMSTO:${f.phone}:${f.message}`;
    }

    case 'phone': {
      const f = fields as PhoneFields;
      if (!f.phone.trim()) return '';
      return `tel:${f.phone}`;
    }

    default:
      return '';
  }
}
