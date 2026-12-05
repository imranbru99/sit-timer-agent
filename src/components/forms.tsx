"use client";

import { useActionState, useState } from "react";
import { RoundClock } from "@/components/clock";
import { sitLine } from "@/lib/sits";
import type { FormState } from "@/lib/types";
import { login, register } from "@/server/auth-actions";
import { saveDeskSettings, saveProfile } from "@/server/account-actions";
import { saveSettings, saveUser } from "@/server/admin-actions";
import { saveMedia, savePlan, savePost, saveTestimonial } from "@/server/content-actions";
import { sendMessage } from "@/server/contact-actions";
import { saveSit } from "@/server/sit-actions";

function FormError({ error }: { error?: string }) {
  if (!error) return null;
  return (
    <p className="error" role="alert">
      {error}
    </p>
  );
}

export function LoginForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState(login, {} as FormState);
  return (
    <form action={action} className="stack card form-card">
      <input type="hidden" name="next" value={next} />
      <label>
        Email
        <input name="email" type="email" autoComplete="username" required />
      </label>
      <label>
        Password
        <input name="password" type="password" autoComplete="current-password" required minLength={8} />
      </label>
      <FormError error={state.error} />
      <button className="btn btn-slate" type="submit" disabled={pending}>
        {pending ? "Signing in" : "Sign in"}
      </button>
    </form>
  );
}

export function RegisterForm() {
  const [state, action, pending] = useActionState(register, {} as FormState);
  return (
    <form action={action} className="stack card form-card">
      <label>
        Name
        <input name="name" autoComplete="name" required minLength={2} />
      </label>
      <label>
        Email
        <input name="email" type="email" autoComplete="email" required />
      </label>
      <label>
        Password
        <input name="password" type="password" autoComplete="new-password" required minLength={8} maxLength={72} />
      </label>
      <FormError error={state.error} />
      <button className="btn btn-slate" type="submit" disabled={pending}>
        {pending ? "Opening" : "Open a desk"}
      </button>
    </form>
  );
}

export function ContactForm() {
  const [state, action, pending] = useActionState(sendMessage, {} as FormState);
  return (
    <form action={action} className="stack card form-card">
      <label>
        Name
        <input name="name" required minLength={2} />
      </label>
      <label>
        Email
        <input name="email" type="email" required />
      </label>
      <label>
        Subject
        <input name="subject" required minLength={3} />
      </label>
      <label>
        Message
        <textarea name="message" required minLength={8} />
      </label>
      <p className="muted">Messages stay on this install. Sit Timer does not send email.</p>
      <FormError error={state.error} />
      <button className="btn btn-slate" type="submit" disabled={pending}>
        {pending ? "Sending" : "Send message"}
      </button>
    </form>
  );
}

function MarkSelect({
  name,
  label,
  value,
  onChange,
}: {
  name: string;
  label: string;
  value: number;
  onChange: (value: number) => void;
}) {
  return (
    <label>
      {label}
      <select name={name} value={value} onChange={(event) => onChange(Number(event.target.value))}>
        {Array.from({ length: 11 }, (_, mark) => (
          <option key={mark} value={mark}>
            {mark}
          </option>
        ))}
      </select>
    </label>
  );
}

export function SitForm({
  area,
  id,
  satOn,
  planned,
  sat,
  worryBefore,
  worryAfter,
  note,
  owners,
  ownerId,
}: {
  area: "desk" | "admin";
  id?: string;
  satOn: string;
  planned: number;
  sat: number;
  worryBefore: number;
  worryAfter: number;
  note: string;
  owners?: { id: string; name: string; email: string }[];
  ownerId?: string;
}) {
  const [state, action, pending] = useActionState(saveSit, {} as FormState);
  const [plannedValue, setPlanned] = useState(planned);
  const [satValue, setSat] = useState(sat);
  const [beforeValue, setBefore] = useState(worryBefore);
  const [afterValue, setAfter] = useState(worryAfter);
  const preview = sitLine(
    Number.isFinite(plannedValue) ? plannedValue : 0,
    Number.isFinite(satValue) ? satValue : 0,
    beforeValue,
    afterValue,
  );

  return (
    <form action={action} className="sit-layout">
      {id ? <input type="hidden" name="id" value={id} /> : null}
      <input type="hidden" name="area" value={area} />
      <div className="stack card form-card">
        {owners && owners.length > 0 && !id ? (
          <label>
            Person
            <select name="ownerId" defaultValue={ownerId || owners[0]?.id}>
              {owners.map((owner) => (
                <option key={owner.id} value={owner.id}>
                  {owner.name} · {owner.email}
                </option>
              ))}
            </select>
          </label>
        ) : null}
        <label>
          Day
          <input name="satOn" type="date" required defaultValue={satOn} />
        </label>
        <div className="split">
          <label>
            Planned minutes
            <input
              name="planned"
              type="number"
              min={1}
              max={240}
              step={1}
              required
              value={plannedValue}
              onChange={(event) => setPlanned(Number(event.target.value))}
            />
          </label>
          <label>
            Minutes sat
            <input
              name="sat"
              type="number"
              min={0}
              max={240}
              step={1}
              required
              value={satValue}
              onChange={(event) => setSat(Number(event.target.value))}
            />
          </label>
        </div>
        <div className="split">
          <MarkSelect name="worryBefore" label="Worry before (0–10)" value={beforeValue} onChange={setBefore} />
          <MarkSelect name="worryAfter" label="Worry after (0–10)" value={afterValue} onChange={setAfter} />
        </div>
        <label>
          Note
          <textarea name="note" defaultValue={note} maxLength={500} placeholder="An ordinary sentence, if you want one." />
        </label>
        <p className="muted">An ordinary note is stored with the sit. A note that needs emergency care is not stored.</p>
        <FormError error={state.error} />
        <button className="btn btn-slate" type="submit" disabled={pending}>
          {pending ? "Saving" : id ? "Save sit" : "Store sit"}
        </button>
      </div>
      <aside className="card preview-card">
        <p className="kicker">Preview</p>
        <RoundClock planned={plannedValue || 0} sat={satValue || 0} />
        <p className="sentence">{preview}</p>
        <p className="muted">Worry change is after minus before. A negative result keeps the minus sign. SIT_CHANGE writes this sentence when sitEnabled is on.</p>
      </aside>
    </form>
  );
}

export function ProfileForm({ name, phone, address }: { name: string; phone: string; address: string }) {
  const [state, action, pending] = useActionState(saveProfile, {} as FormState);
  return (
    <form action={action} className="stack card form-card">
      <label>
        Name
        <input name="name" defaultValue={name} required minLength={2} />
      </label>
      <label>
        Phone
        <input name="phone" defaultValue={phone} />
      </label>
      <label>
        Address
        <input name="address" defaultValue={address} />
      </label>
      <FormError error={state.error} />
      <button className="btn btn-slate" type="submit" disabled={pending}>
        {pending ? "Saving" : "Save profile"}
      </button>
    </form>
  );
}

export function DeskSettingsForm({ notifyOnSit }: { notifyOnSit: boolean }) {
  const [state, action, pending] = useActionState(saveDeskSettings, {} as FormState);
  return (
    <form action={action} className="stack card form-card">
      <label className="check">
        <input name="notifyOnSit" type="checkbox" defaultChecked={notifyOnSit} />
        Notice me when SIT_CHANGE files a new sentence
      </label>
      <label>
        Current password
        <input name="current" type="password" autoComplete="current-password" />
      </label>
      <label>
        New password
        <input name="password" type="password" autoComplete="new-password" minLength={8} maxLength={72} />
      </label>
      <p className="muted">Leave the password fields blank to keep the current password.</p>
      <FormError error={state.error} />
      <button className="btn btn-slate" type="submit" disabled={pending}>
        {pending ? "Saving" : "Save desk settings"}
      </button>
    </form>
  );
}

export function UserForm({
  id,
  name,
  email,
  phone,
  address,
  roleId,
  active,
  notifyOnSit,
  roles,
}: {
  id?: string;
  name?: string;
  email?: string;
  phone?: string;
  address?: string;
  roleId?: string;
  active?: boolean;
  notifyOnSit?: boolean;
  roles: { id: string; name: string }[];
}) {
  const [state, action, pending] = useActionState(saveUser, {} as FormState);
  return (
    <form action={action} className="stack card form-card">
      {id ? <input type="hidden" name="id" value={id} /> : null}
      <label>
        Name
        <input name="name" defaultValue={name} required minLength={2} />
      </label>
      <label>
        Email
        <input name="email" type="email" defaultValue={email} required />
      </label>
      <label>
        Phone
        <input name="phone" defaultValue={phone} />
      </label>
      <label>
        Address
        <input name="address" defaultValue={address} />
      </label>
      <label>
        Role
        <select name="roleId" defaultValue={roleId || roles[0]?.id}>
          {roles.map((role) => (
            <option key={role.id} value={role.id}>
              {role.name}
            </option>
          ))}
        </select>
      </label>
      <label className="check">
        <input name="active" type="checkbox" defaultChecked={active !== false} />
        Active
      </label>
      <label className="check">
        <input name="notifyOnSit" type="checkbox" defaultChecked={notifyOnSit !== false} />
        Sit filed notices
      </label>
      <label>
        {id ? "Replacement password" : "Password"}
        <input name="password" type="password" autoComplete="new-password" minLength={id ? undefined : 8} maxLength={72} required={!id} />
      </label>
      <FormError error={state.error} />
      <button className="btn btn-slate" type="submit" disabled={pending}>
        {pending ? "Saving" : id ? "Save account" : "Create account"}
      </button>
    </form>
  );
}

export function SettingsForm({
  companyName,
  supportEmail,
  deskName,
  sitEnabled,
}: {
  companyName: string;
  supportEmail: string;
  deskName: string;
  sitEnabled: boolean;
}) {
  const [state, action, pending] = useActionState(saveSettings, {} as FormState);
  return (
    <form action={action} className="stack card form-card">
      <label>
        Company name
        <input name="companyName" defaultValue={companyName} />
      </label>
      <label>
        Support email
        <input name="supportEmail" type="email" defaultValue={supportEmail} required />
      </label>
      <label>
        Desk name
        <input name="deskName" defaultValue={deskName} />
      </label>
      <label className="check">
        <input name="sitEnabled" type="checkbox" defaultChecked={sitEnabled} />
        sitEnabled — SIT_CHANGE may write the filed sentence
      </label>
      <p className="muted">When sitEnabled is off, the job records a skip and does not write or erase the sentence.</p>
      <FormError error={state.error} />
      <button className="btn btn-slate" type="submit" disabled={pending}>
        {pending ? "Saving" : "Save settings"}
      </button>
    </form>
  );
}

export function BlogForm({
  id,
  title,
  slug,
  excerpt,
  content,
  authorName,
  published,
}: {
  id?: string;
  title?: string;
  slug?: string;
  excerpt?: string;
  content?: string;
  authorName?: string;
  published?: boolean;
}) {
  const [state, action, pending] = useActionState(savePost, {} as FormState);
  return (
    <form action={action} className="stack card form-card">
      {id ? <input type="hidden" name="id" value={id} /> : null}
      <label>
        Title
        <input name="title" defaultValue={title} required />
      </label>
      <label>
        Slug
        <input name="slug" defaultValue={slug} placeholder="left blank to build from the title" />
      </label>
      <label>
        Excerpt
        <textarea name="excerpt" defaultValue={excerpt} required />
      </label>
      <label>
        Author
        <input name="authorName" defaultValue={authorName} required />
      </label>
      <label>
        Post
        <textarea name="content" defaultValue={content} required className="tall" />
      </label>
      <label className="check">
        <input name="published" type="checkbox" defaultChecked={published !== false} />
        Published
      </label>
      <FormError error={state.error} />
      <button className="btn btn-slate" type="submit" disabled={pending}>
        {pending ? "Saving" : "Save post"}
      </button>
    </form>
  );
}

export function TestimonialForm() {
  const [state, action, pending] = useActionState(saveTestimonial, {} as FormState);
  return (
    <form action={action} className="stack card form-card">
      <label>
        Name
        <input name="name" required />
      </label>
      <label>
        Role
        <input name="role" />
      </label>
      <label>
        Quote
        <textarea name="quote" required />
      </label>
      <label>
        Sort
        <input name="sortOrder" type="number" defaultValue={0} />
      </label>
      <label className="check">
        <input name="published" type="checkbox" defaultChecked />
        Published
      </label>
      <FormError error={state.error} />
      <button className="btn btn-slate" type="submit" disabled={pending}>
        {pending ? "Saving" : "Add quote"}
      </button>
    </form>
  );
}

export function PlanForm() {
  const [state, action, pending] = useActionState(savePlan, {} as FormState);
  return (
    <form action={action} className="stack card form-card">
      <label>
        Name
        <input name="name" required />
      </label>
      <label>
        Price
        <input name="price" required />
      </label>
      <label>
        Period
        <input name="period" defaultValue="install" />
      </label>
      <label>
        Description
        <textarea name="description" />
      </label>
      <label>
        Features, one per line
        <textarea name="features" />
      </label>
      <label>
        Sort
        <input name="sortOrder" type="number" defaultValue={0} />
      </label>
      <label className="check">
        <input name="highlighted" type="checkbox" />
        Highlight
      </label>
      <FormError error={state.error} />
      <button className="btn btn-slate" type="submit" disabled={pending}>
        {pending ? "Saving" : "Add plan"}
      </button>
    </form>
  );
}

export function MediaForm() {
  const [state, action, pending] = useActionState(saveMedia, {} as FormState);
  return (
    <form action={action} className="stack card form-card">
      <label>
        Name
        <input name="name" required />
      </label>
      <label>
        Path
        <input name="path" required placeholder="/the-clock" />
      </label>
      <label>
        Mime
        <input name="mime" required placeholder="text/html" />
      </label>
      <label>
        Note
        <input name="note" />
      </label>
      <p className="muted">This register stores a name and a path. It does not upload a file.</p>
      <FormError error={state.error} />
      <button className="btn btn-slate" type="submit" disabled={pending}>
        {pending ? "Saving" : "Add to register"}
      </button>
    </form>
  );
}
