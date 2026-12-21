import { requireAdmin } from "@/lib/auth";
import { PageHeader } from "@/components/PageHeader";
import { ActionForm } from "@/components/ActionForm";
import { Field } from "@/components/Fields";
import { addAdmin, changePassword, updateProfile } from "@/lib/actions";
import { listAdmins } from "@/lib/data";
import { Avatar } from "@/components/Avatar";
import { ProfilePhotoUploader, RemovePhotoButton } from "./ProfilePhoto";
import { RemoveAdminButton } from "./RemoveAdminButton";
import { fmtDate } from "@/lib/format";

export default async function SettingsPage() {
  const me = await requireAdmin();
  const admins = await listAdmins();
  const mine = admins.find((a) => a.id === me.id);
  return (
    <>
      <PageHeader title="Admin Settings" subtitle="Manage HR administrator accounts. Only administrators can sign in to this portal." />
      <section className="card mb-6 min-w-0 p-5">
        <h2 className="mb-4 font-semibold">My Profile</h2>
        <div className="flex flex-col gap-6 md:flex-row md:items-start">
          <div className="flex flex-col items-center gap-3 md:w-56">
            <Avatar name={mine?.name ?? me.name} src={mine?.photo_url} size={128} />
            <ProfilePhotoUploader hasPhoto={!!mine?.photo_url} />
            {mine?.photo_url && <RemovePhotoButton />}
            <p className="text-center text-xs text-gray-400">JPEG, PNG or WebP, up to 2 MB. Shown in the top bar.</p>
          </div>
          <ActionForm action={updateProfile} submitLabel="Save Profile" className="flex-1">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Full name" name="name" required defaultValue={mine?.name ?? me.name} />
              <Field label="Title" name="title" defaultValue={mine?.title ?? me.title} placeholder="HR Director" />
              <div className="sm:col-span-2">
                <div className="label">Sign-in email</div>
                <div className="mt-1 text-sm">{me.email}</div>
              </div>
            </div>
          </ActionForm>
        </div>
      </section>
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <section className="card min-w-0 p-5">
          <h2 className="mb-1 font-semibold">HR Administrators</h2>
          <p className="mb-4 text-sm text-gray-500">Single role: ADMIN. Every account below has full upload and edit access.</p>
          <ul className="divide-y divide-gray-100">
            {admins.map((a) => (
              <li key={a.id} className="flex items-center gap-3 py-3">
                <Avatar name={a.name} src={a.photo_url} size={36} />
                <div className="flex-1">
                  <div className="font-medium">{a.name} <span className="text-sm font-normal text-gray-500">· {a.title}</span></div>
                  <div className="text-xs text-gray-500">{a.email} · added {fmtDate(a.created_at)}</div>
                </div>
                {a.id === me.id ? <span className="text-xs text-gray-400">You</span> : <RemoveAdminButton id={a.id} />}
              </li>
            ))}
          </ul>
          <ActionForm action={addAdmin} submitLabel="Add Administrator" resetOnSuccess className="mt-4 rounded-lg bg-gray-50 p-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Full name" name="name" required />
              <Field label="Title" name="title" placeholder="HR Administrator" />
              <Field label="Email" name="email" type="email" required />
              <Field label="Temporary password" name="password" type="password" required hint="At least 10 characters" />
            </div>
          </ActionForm>
        </section>
        <section className="card min-w-0 p-5">
          <h2 className="mb-4 font-semibold">Change Your Password</h2>
          <ActionForm action={changePassword} submitLabel="Update Password" resetOnSuccess>
            <div className="grid gap-3">
              <Field label="Current password" name="current" type="password" required />
              <Field label="New password" name="next" type="password" required hint="At least 10 characters" />
              <Field label="Confirm new password" name="confirm" type="password" required />
            </div>
          </ActionForm>
        </section>
      </div>
    </>
  );
}
