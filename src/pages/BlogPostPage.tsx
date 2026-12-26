import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowRight, ArrowLeft, Clock, Calendar, Share2, Check, User } from 'lucide-react';
import { useCms } from '../context/CmsContext';
import { resolveSafeImage } from '../utils/resolveImage';
import { RichTextRenderer } from '../components/RichTextRenderer';
import { usePageSeo } from '../utils/usePageSeo';

export const BlogPostPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { publishedPosts, categories } = useCms();
  const [copied, setCopied] = useState(false);

  const idx = publishedPosts.findIndex((p) => p.slug === slug);
  const post = idx >= 0 ? publishedPosts[idx] : undefined;

  usePageSeo({
    title: post?.seoTitle || post?.title || 'مقاله | استودیو مهدیس جلیلیان',
    description: post?.seoDescription || post?.excerpt,
    canonical: post?.canonicalUrl,
    ogImage: post?.ogImage || post?.featuredImage,
  });

  if (!post) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center bg-ivory px-5 text-center text-charcoal">
        <h1 className="text-2xl font-black">مقاله موردنظر یافت نشد</h1>
        <p className="mt-2 text-sm text-charcoal/70">ممکن است این مقاله در وضعیت پیش‌نویس باشد یا آدرس آن تغییر کرده باشد.</p>
        <Link to="/blog" className="btn-gold mt-6 text-xs">
          بازگشت به مجله معماری
        </Link>
      </div>
    );
  }

  const cat = categories.find((c) => c.id === post.categoryId);
  const prevPost = idx > 0 ? publishedPosts[idx - 1] : null;
  const nextPost = idx < publishedPosts.length - 1 ? publishedPosts[idx + 1] : null;
  const related = publishedPosts.filter((p) => p.id !== post.id).slice(0, 3);

  const shareUrl = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors gracefully
    }
  };

  return (
    <div className="min-h-screen bg-ivory text-charcoal">
      {/* Dark Article Header */}
      <section className="border-b border-charcoal-border bg-[#141619] py-12 text-ivory lg:py-16">
        <div className="mx-auto max-w-4xl px-5 sm:px-8">
          <Link
            to="/blog"
            className="mb-6 inline-flex items-center gap-1.5 rounded-full border border-white/20 px-4 py-1.5 text-xs text-ivory/85 transition hover:border-gold hover:text-gold"
          >
            <ArrowRight className="h-3.5 w-3.5" /> بازگشت به مجله
          </Link>

          <div className="flex flex-wrap items-center gap-2 text-[11px]">
            {cat && (
              <span className="rounded-full bg-gold px-3 py-1 font-bold text-charcoal">
                {cat.name}
              </span>
            )}
            <span className="inline-flex items-center gap-1 text-concrete">
              <Calendar className="h-3.5 w-3.5 text-gold" />
              {new Date(post.publishedAt).toLocaleDateString('fa-IR')}
            </span>
            <span className="inline-flex items-center gap-1 text-concrete">
              <Clock className="h-3.5 w-3.5 text-gold" /> {post.readingTimeMinutes} دقیقه مطالعه
            </span>
          </div>

          <h1 className="mt-4 text-2xl font-black leading-[1.4] text-ivory sm:text-4xl lg:text-[42px]">
            {post.title}
          </h1>
          <p className="mt-4 text-sm leading-8 text-concrete sm:text-base">{post.excerpt}</p>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5">
            <div className="flex items-center gap-2.5 text-xs">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gold/20 text-gold">
                <User className="h-4 w-4" />
              </div>
              <div>
                <div className="font-bold text-ivory">{post.authorName}</div>
                <div className="text-[11px] text-concrete">استودیو معماری داخلی مهدیس جلیلیان</div>
              </div>
            </div>

            <button
              type="button"
              onClick={shareUrl}
              className="inline-flex items-center gap-1.5 rounded-full border border-gold/50 px-4 py-2 text-xs font-semibold text-gold transition hover:bg-gold hover:text-charcoal"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Share2 className="h-3.5 w-3.5" />}
              <span>{copied ? 'لینک کپی شد' : 'اشتراک‌گذاری مقاله'}</span>
            </button>
          </div>
        </div>
      </section>

      {/* Main Article Body */}
      <article className="mx-auto max-w-4xl px-5 py-12 sm:px-8 lg:py-16">
        {post.featuredImage && (
          <img
            src={resolveSafeImage(post.featuredImage)}
            alt={post.featuredAlt || post.title}
            className="mb-10 aspect-[16/9] w-full rounded-2xl border border-charcoal/10 object-cover shadow-editorial"
          />
        )}

        <RichTextRenderer html={post.contentHtml} />

        {post.tags.length > 0 && (
          <div className="mt-10 flex flex-wrap items-center gap-2 border-t border-charcoal/15 pt-6">
            <span className="text-xs font-bold text-taupe">برچسب‌ها:</span>
            {post.tags.map((t) => (
              <span key={t} className="rounded-full bg-white px-3 py-1 text-xs font-medium text-charcoal border border-charcoal/10">
                #{t}
              </span>
            ))}
          </div>
        )}

        {/* Prev / Next Navigation */}
        {(prevPost || nextPost) && (
          <div className="mt-12 grid gap-4 border-t border-charcoal/15 pt-8 sm:grid-cols-2">
            {prevPost ? (
              <Link
                to={`/blog/${prevPost.slug}`}
                className="rounded-xl border border-charcoal/10 bg-white p-5 transition hover:border-gold-dark"
              >
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-gold-dark">
                  <ArrowRight className="h-3.5 w-3.5" /> مقاله قبلی
                </span>
                <div className="mt-1 text-sm font-extrabold text-charcoal">{prevPost.title}</div>
              </Link>
            ) : <div />}
            {nextPost && (
              <Link
                to={`/blog/${nextPost.slug}`}
                className="rounded-xl border border-charcoal/10 bg-white p-5 text-left transition hover:border-gold-dark"
              >
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-gold-dark">
                  مقاله بعدی <ArrowLeft className="h-3.5 w-3.5" />
                </span>
                <div className="mt-1 text-sm font-extrabold text-charcoal">{nextPost.title}</div>
              </Link>
            )}
          </div>
        )}
      </article>

      {/* Related Articles */}
      {related.length > 0 && (
        <section className="border-t border-charcoal/10 bg-white py-14">
          <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
            <h2 className="mb-6 text-xl font-black text-charcoal">مقالات مرتبط</h2>
            <div className="grid gap-5 md:grid-cols-3">
              {related.map((r) => (
                <Link
                  key={r.id}
                  to={`/blog/${r.slug}`}
                  className="group overflow-hidden rounded-xl border border-charcoal/10 bg-ivory-soft transition hover:border-gold-dark"
                >
                  <div className="aspect-[16/10] overflow-hidden bg-charcoal">
                    <img
                      src={resolveSafeImage(r.featuredImage)}
                      alt={r.featuredAlt || r.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-4">
                    <div className="text-sm font-bold text-charcoal group-hover:text-gold-dark">{r.title}</div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
};
