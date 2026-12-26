import React, { useState } from 'react';
import { History, RotateCcw, Shield, Activity, UserCheck } from 'lucide-react';
import { useCms } from '../../context/CmsContext';
import type { CmsRevision } from '../../types/cms';
import { ConfirmDialog } from '../ConfirmDialog';

export const AdminRevisionsUsers: React.FC<{
  mode: 'revisions' | 'users';
  onToast: (msg: string, type?: 'ok' | 'err') => void;
}> = ({ mode, onToast }) => {
  const { revisions, activity, roles, restoreRevision, userEmail, userRole } = useCms();
  const [filterType, setFilterType] = useState('all');
  const [restoreTarget, setRestoreTarget] = useState<CmsRevision | null>(null);

  if (mode === 'users') {
    return (
      <div className="space-y-6">
        <div className="rounded-2xl border border-[#DDD7CE] bg-white p-6">
          <div className="mb-4 flex items-center gap-2.5">
            <Shield className="h-5 w-5 text-[#A58B68]" />
            <div>
              <h2 className="text-base font-extrabold text-[#252525]">مدیریت کاربران و سطوح دسترسی (RBAC)</h2>
              <p className="text-xs text-[#77736D]">
                مجوزهای نوشتن در سطح دیتابیس (Supabase RLS) بر اساس <code>app_metadata.role</code> در JWT سرور بررسی می‌شوند.
              </p>
            </div>
          </div>

          <div className="mb-6 grid gap-3 md:grid-cols-3">
            {[
              { role: 'super_admin', label: 'مدیر ارشد (Super Admin)', desc: 'دسترسی کامل به تمام صفحات، پروژه‌ها، مقالات، رسانه، تنظیمات، سئو و کاربران.' },
              { role: 'editor', label: 'سردبیر (Editor)', desc: 'ویرایش و انتشار صفحات، پروژه‌ها، مقالات وبلاگ، دسته‌بندی‌ها و کتابخانه رسانه.' },
              { role: 'author', label: 'نویسنده (Author)', desc: 'ایجاد و ویرایش پیش‌نویس مقالات خود و آپلود تصویر در کتابخانه رسانه.' },
            ].map((r) => (
              <div key={r.role} className="rounded-xl border border-[#EEECE6] bg-[#F7F6F2] p-4">
                <div className="font-mono text-[11px] font-bold text-[#A58B68]">{r.role}</div>
                <div className="mt-1 text-sm font-bold text-[#252525]">{r.label}</div>
                <p className="mt-1.5 text-xs leading-6 text-[#77736D]">{r.desc}</p>
              </div>
            ))}
          </div>

          <div className="overflow-x-auto rounded-xl border border-[#DDD7CE]">
            <table className="w-full text-right text-xs">
              <thead className="bg-[#EEECE6] font-bold text-[#252525]">
                <tr>
                  <th className="px-4 py-3">نام نمایشی</th>
                  <th className="px-4 py-3">ایمیل</th>
                  <th className="px-4 py-3">نقش دسترسی</th>
                  <th className="px-4 py-3">وضعیت</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEECE6] bg-white">
                {roles.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-4 py-6 text-center text-[#77736D]">
                      <UserCheck className="mx-auto mb-1.5 h-5 w-5 text-[#A58B68]" />
                      نشست فعلی: <strong>{userEmail || 'حالت محلی'}</strong> ({userRole})
                    </td>
                  </tr>
                ) : (
                  roles.map((u) => (
                    <tr key={u.userId}>
                      <td className="px-4 py-3 font-semibold text-[#252525]">{u.displayName || '—'}</td>
                      <td dir="ltr" className="px-4 py-3 text-right font-mono text-[#77736D]">{u.email}</td>
                      <td className="px-4 py-3">
                        <span className="rounded-full bg-[#EEECE6] px-2.5 py-1 font-mono text-[11px] font-bold text-[#252525]">
                          {u.role}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-emerald-700 font-semibold">فعال</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <p className="mt-4 rounded-xl border border-[#DDD7CE] bg-[#F7F6F2] p-3.5 text-[11px] leading-6 text-[#77736D]">
            <strong>نکته امنیتی:</strong> ایجاد حساب کاربری جدید یا تغییر نقش سرور-محور (<code>app_metadata.role</code>) از طریق داشبورد امن Supabase Authentication انجام می‌شود تا هیچ کلید مدیریتی خصوصی سرور در مرورگر قرار نگیرد.
          </p>
        </div>
      </div>
    );
  }

  const filtered = filterType === 'all' ? revisions : revisions.filter((r) => r.entityType === filterType);

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[#DDD7CE] bg-white p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <History className="h-5 w-5 text-[#A58B68]" />
            <h2 className="text-base font-extrabold text-[#252525]">تاریخچه نسخه‌ها و بازیابی (Revision History)</h2>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {[
              { id: 'all', label: 'همه' },
              { id: 'page', label: 'صفحات' },
              { id: 'project', label: 'پروژه‌ها' },
              { id: 'post', label: 'مقالات' },
              { id: 'settings', label: 'تنظیمات' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setFilterType(t.id)}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                  filterType === t.id ? 'bg-[#252525] text-white' : 'bg-[#EEECE6] text-[#77736D]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#DDD7CE] bg-[#F7F6F2] p-8 text-center text-xs text-[#77736D]">
            هنوز نسخه‌ای در تاریخچه ثبت نشده است. با هر بار ذخیره صفحه، پروژه، مقاله یا تنظیمات در Supabase، یک نسخه قابل بازیابی ثبت می‌شود.
          </div>
        ) : (
          <div className="divide-y divide-[#EEECE6]">
            {filtered.map((rev) => (
              <div key={rev.id} className="flex flex-wrap items-center justify-between gap-3 py-3.5">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-[#EEECE6] px-2 py-0.5 font-mono text-[10px] font-bold text-[#A58B68]">
                      {rev.entityType}
                    </span>
                    <span className="text-xs font-bold text-[#252525]">{rev.entityTitle}</span>
                  </div>
                  <div className="mt-1 text-[11px] text-[#77736D]">
                    {rev.summary} · توسط {rev.changedBy} · {new Date(rev.createdAt).toLocaleString('fa-IR')}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setRestoreTarget(rev)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#C9BBA7] px-3 py-1.5 text-xs font-bold text-[#252525] transition hover:border-[#A58B68] hover:text-[#A58B68]"
                >
                  <RotateCcw className="h-3.5 w-3.5" /> بازیابی این نسخه
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Audit Activity Stream */}
      <div className="rounded-2xl border border-[#DDD7CE] bg-white p-6">
        <div className="mb-4 flex items-center gap-2">
          <Activity className="h-5 w-5 text-[#A58B68]" />
          <h3 className="text-sm font-extrabold text-[#252525]">گزارش کامل فعالیت‌ها (Audit Log)</h3>
        </div>
        {activity.length === 0 ? (
          <div className="text-xs text-[#77736D]">هنوز فعالیتی ثبت نشده است.</div>
        ) : (
          <div className="max-h-[360px] space-y-2 overflow-y-auto">
            {activity.map((a) => (
              <div key={a.id} className="flex items-center justify-between gap-2 rounded-lg bg-[#F7F6F2] px-3.5 py-2 text-xs">
                <span className="font-medium text-[#252525]">
                  {a.action} — <span className="text-[#77736D]">{a.entityTitle}</span>
                </span>
                <span className="shrink-0 text-[10px] text-[#77736D]">
                  {a.actorEmail} · {new Date(a.createdAt).toLocaleString('fa-IR')}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(restoreTarget)}
        title="بازیابی نسخه قبلی"
        description={`آیا می‌خواهید «${restoreTarget?.entityTitle}» به نسخه ثبت‌شده در ${restoreTarget ? new Date(restoreTarget.createdAt).toLocaleString('fa-IR') : ''} بازگردانده شود؟`}
        confirmLabel="بله، بازیابی شود"
        danger={false}
        onConfirm={async () => {
          if (!restoreTarget) return;
          const res = await restoreRevision(restoreTarget);
          if (res.ok) onToast('نسخه انتخاب‌شده با موفقیت بازیابی شد.');
          else onToast(res.error || 'خطا در بازیابی.', 'err');
          setRestoreTarget(null);
        }}
        onCancel={() => setRestoreTarget(null)}
      />
    </div>
  );
};
