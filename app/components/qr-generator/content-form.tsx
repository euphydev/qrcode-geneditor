import {
  CONTENT_TYPES,
  WIFI_ENCRYPTION_OPTIONS,
  type ContactFields,
  type ContentFields,
  type ContentType,
  type EmailFields,
  type PhoneFields,
  type SmsFields,
  type TextFields,
  type UrlFields,
  type WifiFields,
} from '@/lib/qr/content';
import { Checkbox, Field, Segmented, TextareaField, TextInput } from './ui';

export function ContentForm({
  contentType,
  fields,
  onContentTypeChange,
  onFieldChange,
}: {
  contentType: ContentType;
  fields: ContentFields[ContentType];
  onContentTypeChange: (type: ContentType) => void;
  onFieldChange: <T extends ContentType>(type: T, patch: Partial<ContentFields[T]>) => void;
}) {
  return (
    <div className="flex flex-col gap-5">
      <Field label="Type">
        <Segmented options={CONTENT_TYPES} value={contentType} onChange={onContentTypeChange} />
      </Field>

      {contentType === 'text' && (
        <TextareaField
          label="Text"
          value={(fields as TextFields).value}
          onChange={(v) => onFieldChange('text', { value: v })}
          placeholder="Enter a URL, message, or any text…"
        />
      )}

      {contentType === 'url' && (
        <TextInput
          label="URL"
          value={(fields as UrlFields).url}
          onChange={(v) => onFieldChange('url', { url: v })}
          placeholder="example.com"
        />
      )}

      {contentType === 'wifi' &&
        (() => {
          const f = fields as WifiFields;
          return (
            <>
              <TextInput
                label="Network name (SSID)"
                value={f.ssid}
                onChange={(v) => onFieldChange('wifi', { ssid: v })}
              />
              <TextInput
                label="Password"
                type="password"
                value={f.password}
                disabled={f.encryption === 'nopass'}
                onChange={(v) => onFieldChange('wifi', { password: v })}
              />
              <Field label="Encryption">
                <Segmented
                  options={WIFI_ENCRYPTION_OPTIONS}
                  value={f.encryption}
                  onChange={(v) => onFieldChange('wifi', { encryption: v })}
                />
              </Field>
              <Checkbox
                label="Hidden network"
                checked={f.hidden}
                onChange={(v) => onFieldChange('wifi', { hidden: v })}
              />
            </>
          );
        })()}

      {contentType === 'contact' &&
        (() => {
          const f = fields as ContactFields;
          return (
            <>
              <div className="flex gap-4">
                <TextInput
                  label="First name"
                  value={f.firstName}
                  onChange={(v) => onFieldChange('contact', { firstName: v })}
                />
                <TextInput
                  label="Last name"
                  value={f.lastName}
                  onChange={(v) => onFieldChange('contact', { lastName: v })}
                />
              </div>
              <TextInput
                label="Organization"
                value={f.organization}
                onChange={(v) => onFieldChange('contact', { organization: v })}
              />
              <TextInput
                label="Phone"
                type="tel"
                value={f.phone}
                onChange={(v) => onFieldChange('contact', { phone: v })}
              />
              <TextInput
                label="Email"
                type="email"
                value={f.email}
                onChange={(v) => onFieldChange('contact', { email: v })}
              />
              <TextInput
                label="Website"
                value={f.url}
                onChange={(v) => onFieldChange('contact', { url: v })}
              />
            </>
          );
        })()}

      {contentType === 'email' &&
        (() => {
          const f = fields as EmailFields;
          return (
            <>
              <TextInput
                label="To"
                type="email"
                value={f.to}
                onChange={(v) => onFieldChange('email', { to: v })}
              />
              <TextInput
                label="Subject"
                value={f.subject}
                onChange={(v) => onFieldChange('email', { subject: v })}
              />
              <TextareaField
                label="Body"
                value={f.body}
                onChange={(v) => onFieldChange('email', { body: v })}
              />
            </>
          );
        })()}

      {contentType === 'sms' &&
        (() => {
          const f = fields as SmsFields;
          return (
            <>
              <TextInput
                label="Phone number"
                type="tel"
                value={f.phone}
                onChange={(v) => onFieldChange('sms', { phone: v })}
              />
              <TextareaField
                label="Message"
                value={f.message}
                onChange={(v) => onFieldChange('sms', { message: v })}
              />
            </>
          );
        })()}

      {contentType === 'phone' && (
        <TextInput
          label="Phone number"
          type="tel"
          value={(fields as PhoneFields).phone}
          onChange={(v) => onFieldChange('phone', { phone: v })}
        />
      )}
    </div>
  );
}
