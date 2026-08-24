import { useState } from 'react';
import { motion } from 'framer-motion';
import { useSEO } from '../lib/seo';
import {
  Check,
  X,
  Zap,
  Star,
  Building2,
  ChevronDown,
} from 'lucide-react';
import { cn } from '../lib/utils';
import Button from '../components/ui/Button';

const stagger = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.1 } },
};

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' as const } },
};

interface PlanFeature {
  text: string;
  included: boolean;
}

interface Plan {
  name: string;
  price: string;
  period: string;
  description: string;
  icon: typeof Zap;
  features: PlanFeature[];
  cta: string;
  popular?: boolean;
  gradient: string;
}

const plans: Plan[] = [
  {
    name: 'Free',
    price: '$0',
    period: 'forever',
    description: 'Perfect for personal use and trying out our tools.',
    icon: Star,
    gradient: 'from-zinc-500 to-gray-600',
    cta: 'Get Started Free',
    features: [
      { text: 'Basic image tools', included: true },
      { text: 'Limited processing (50/day)', included: true },
      { text: 'Standard export quality', included: true },
      { text: 'JPG & PNG support', included: true },
      { text: 'Batch processing', included: false },
      { text: 'Advanced export options', included: false },
      { text: 'All file formats', included: false },
      { text: 'Priority support', included: false },
      { text: 'No watermarks', included: false },
    ],
  },
  {
    name: 'Pro',
    price: '$9.99',
    period: '/mo',
    description: 'For professionals who need more power and flexibility.',
    icon: Zap,
    gradient: 'from-violet-500 to-purple-600',
    cta: 'Start Pro Trial',
    popular: true,
    features: [
      { text: 'All image tools', included: true },
      { text: 'Unlimited processing', included: true },
      { text: 'Batch processing', included: true },
      { text: 'Advanced export options', included: true },
      { text: 'All file formats', included: true },
      { text: 'Priority support', included: true },
      { text: 'No watermarks', included: true },
      { text: 'Custom branding', included: false },
      { text: 'API access', included: false },
    ],
  },
  {
    name: 'Business',
    price: '$29.99',
    period: '/mo',
    description: 'For teams and businesses with advanced needs.',
    icon: Building2,
    gradient: 'from-blue-500 to-cyan-600',
    cta: 'Contact Sales',
    features: [
      { text: 'Everything in Pro', included: true },
      { text: 'Team features (5 seats)', included: true },
      { text: 'Large batch (1000+ files)', included: true },
      { text: 'API access', included: true },
      { text: 'Custom branding', included: true },
      { text: 'Dedicated support', included: true },
      { text: 'SLA guarantee', included: true },
      { text: 'Custom integrations', included: true },
      { text: 'On-premise option', included: true },
    ],
  },
];

const faqs = [
  {
    q: 'Can I cancel my subscription anytime?',
    a: 'Yes, you can cancel your subscription at any time. Your access will continue until the end of your current billing period.',
  },
  {
    q: 'What payment methods do you accept?',
    a: 'We accept all major credit cards (Visa, Mastercard, American Express), PayPal, and bank transfers for annual plans.',
  },
  {
    q: 'Is there a free trial for Pro?',
    a: 'Yes! We offer a 14-day free trial for the Pro plan. No credit card required to start.',
  },
  {
    q: 'What happens to my data if I downgrade?',
    a: 'Your data is always safe. If you downgrade, you keep all your files. You just lose access to premium features.',
  },
  {
    q: 'Do you offer refunds?',
    a: 'We offer a 30-day money-back guarantee on all paid plans. If you\'re not satisfied, contact us for a full refund.',
  },
  {
    q: 'Can I upgrade or downgrade my plan?',
    a: 'Absolutely! You can change your plan at any time. When upgrading, you\'ll be prorated for the remainder of the billing cycle.',
  },
];

export default function Pricing() {
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  useSEO({
    title: 'Pricing – Free Image Tools Forever, Pro Plans for Power Users',
    description:
      'Start free with PixelTools: 155+ image tools at no cost, no sign-up. Upgrade to Pro for batch processing, AI credits, API access and priority support. 14-day free trial, cancel anytime.',
    keywords: [
      'pixeltools pricing',
      'free image tools',
      'photo editor pricing',
      'image compressor pro plan',
      'ai upscaler plans',
      'batch image processing api',
    ],
    path: '/pricing',
    jsonLd: [
      {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: faqs.map((faq) => ({
          '@type': 'Question',
          name: faq.q,
          acceptedAnswer: { '@type': 'Answer', text: faq.a },
        })),
      },
      {
        '@context': 'https://schema.org',
        '@type': 'OfferCatalog',
        name: 'PixelTools Plans',
        itemListElement: [
          {
            '@type': 'Offer',
            name: 'Free',
            price: '0',
            priceCurrency: 'USD',
            description: 'All core image tools, free forever.',
          },
          {
            '@type': 'Offer',
            name: 'Pro',
            priceCurrency: 'USD',
            description: 'Batch processing, AI credits, API access and priority support.',
          },
          {
            '@type': 'Offer',
            name: 'Enterprise',
            priceCurrency: 'USD',
            description: 'Team features, SLA guarantee and custom integrations.',
          },
        ],
      },
    ],
  });

  return (
    <div className="min-h-screen py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center max-w-3xl mx-auto"
        >
          <div className="mb-4 inline-flex items-center gap-1.5 rounded-full border border-line/80 bg-white/80 px-3.5 py-1 text-xs font-bold text-primary shadow-xs backdrop-blur-md dark:border-edge dark:bg-white/[0.05] dark:text-primary-light">
            <Star className="h-3.5 w-3.5 fill-primary text-primary dark:fill-primary-light dark:text-primary-light" />
            Simple, Transparent Pricing
          </div>
          <h1 className="font-display text-4xl font-black tracking-tight text-heading dark:text-snow sm:text-5xl">
            Flexible Plans for Every Creator
          </h1>
          <p className="mt-4 text-base sm:text-lg text-body dark:text-mist">
            Choose the plan that best fits your workflow. Start completely free and upgrade as you scale.
          </p>
        </motion.div>

        {/* Pricing Cards */}
        <motion.div
          variants={stagger}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: '-80px' }}
          className="mt-14 grid gap-8 lg:grid-cols-3"
        >
          {plans.map((plan) => (
            <motion.div
              key={plan.name}
              variants={fadeUp}
              className={cn(
                'relative flex flex-col rounded-3xl p-8 transition-all duration-300 backdrop-blur-xl',
                plan.popular
                  ? 'border-2 border-primary/50 bg-white/90 shadow-[0_16px_48px_-12px_rgb(124_58_237/0.35)] dark:bg-onyx/90 dark:border-primary-light/50 dark:shadow-[0_16px_48px_-12px_rgb(124_58_237/0.5)] lg:-translate-y-2'
                  : 'border border-line/80 bg-white/70 shadow-sm hover:shadow-md dark:border-edge/80 dark:bg-onyx/50'
              )}
            >
              {plan.popular && (
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
                  <span className="badge-new shadow-md">
                    <Star className="h-3 w-3 fill-white" />
                    Most Popular
                  </span>
                </div>
              )}

              {/* Plan Header */}
              <div className="flex items-center gap-3.5">
                <div
                  className={cn(
                    'flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br shadow-sm',
                    plan.gradient
                  )}
                >
                  <plan.icon className="h-5 w-5 text-white" />
                </div>
                <div>
                  <h3 className="font-display text-xl font-extrabold text-heading dark:text-snow">
                    {plan.name}
                  </h3>
                </div>
              </div>

              {/* Price */}
              <div className="mt-6 flex items-baseline gap-1">
                <span className="font-display text-4xl font-black tracking-tight text-heading dark:text-snow sm:text-5xl">
                  {plan.price}
                </span>
                <span className="text-sm font-semibold text-muted dark:text-fog">
                  {plan.period}
                </span>
              </div>

              <p className="mt-2 text-sm text-body dark:text-mist">
                {plan.description}
              </p>

              {/* CTA */}
              <div className="mt-7">
                <Button
                  variant={plan.popular ? 'primary' : 'outline'}
                  size="lg"
                  className="w-full"
                >
                  {plan.cta}
                </Button>
              </div>

              {/* Features */}
              <div className="mt-8 space-y-3.5 border-t border-line/60 pt-6 dark:border-edge/60">
                {plan.features.map((feature) => (
                  <div key={feature.text} className="flex items-start gap-3">
                    {feature.included ? (
                      <div className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 dark:bg-emerald-500/20">
                        <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" strokeWidth={2.5} />
                      </div>
                    ) : (
                      <div className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-coal/[0.05] dark:bg-white/[0.05]">
                        <X className="h-3 w-3 text-muted dark:text-fog" />
                      </div>
                    )}
                    <span
                      className={cn(
                        'text-sm font-medium',
                        feature.included
                          ? 'text-heading dark:text-snow'
                          : 'text-muted dark:text-fog'
                      )}
                    >
                      {feature.text}
                    </span>
                  </div>
                ))}
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* Feature Comparison */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mt-24"
        >
          <div className="text-center max-w-xl mx-auto">
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-heading dark:text-snow">
              Feature Breakdown
            </h2>
            <p className="mt-2 text-sm text-body dark:text-mist">
              A comprehensive side-by-side view of all features included in each plan.
            </p>
          </div>

          <div className="mt-10 overflow-hidden rounded-3xl border border-line/80 bg-white/70 shadow-sm backdrop-blur-xl dark:border-edge/80 dark:bg-onyx/40">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left">
                <thead>
                  <tr className="border-b border-line/80 bg-paper/60 dark:border-edge/80 dark:bg-white/[0.02]">
                    <th className="py-4.5 px-6 text-xs font-black uppercase tracking-wider text-muted dark:text-fog">
                      Feature
                    </th>
                    {plans.map((plan) => (
                      <th
                        key={plan.name}
                        className={cn(
                          'py-4.5 px-6 text-center text-xs font-black uppercase tracking-wider',
                          plan.popular
                            ? 'text-primary dark:text-primary-light'
                            : 'text-heading dark:text-snow'
                        )}
                      >
                        {plan.name}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-line/60 dark:divide-edge/60">
                  {[
                    { feature: 'Image Tools', free: 'Basic (50+)', pro: 'All 155+ Tools', business: 'All 155+ Tools' },
                    { feature: 'Daily Processing', free: '50 Operations', pro: 'Unlimited', business: 'Unlimited' },
                    { feature: 'Batch Processing', free: '—', pro: '100 files at once', business: '1000+ files at once' },
                    { feature: 'Export Quality', free: 'Standard', pro: 'Lossless / Ultra-HD', business: 'Lossless / Ultra-HD' },
                    { feature: 'File Formats', free: 'JPG, PNG, WEBP', pro: 'All 30+ Formats', business: 'All 30+ Formats' },
                    { feature: 'Watermarks', free: 'None', pro: 'None', business: 'None' },
                    { feature: 'Processing Priority', free: 'Standard', pro: 'High Speed', business: 'Dedicated Cloud' },
                    { feature: 'Team Seats', free: '1 User', pro: '1 User', business: '5 Users Included' },
                    { feature: 'API Access', free: '—', pro: '—', business: 'Full REST API' },
                    { feature: 'Custom Branding', free: '—', pro: '—', business: 'White-label' },
                  ].map((row, i) => (
                    <tr
                      key={row.feature}
                      className={cn(
                        'transition-colors hover:bg-coal/[0.02] dark:hover:bg-white/[0.02]',
                        i % 2 === 0 ? 'bg-transparent' : 'bg-coal/[0.015] dark:bg-white/[0.015]'
                      )}
                    >
                      <td className="py-4 px-6 text-sm font-semibold text-heading dark:text-snow">
                        {row.feature}
                      </td>
                      <td className="py-4 px-6 text-center text-sm font-medium text-muted dark:text-fog">
                        {row.free}
                      </td>
                      <td className="py-4 px-6 text-center text-sm font-bold text-primary dark:text-primary-light">
                        {row.pro}
                      </td>
                      <td className="py-4 px-6 text-center text-sm font-bold text-heading dark:text-snow">
                        {row.business}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </motion.div>

        {/* FAQ */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="mx-auto mt-24 max-w-3xl"
        >
          <div className="text-center">
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-heading dark:text-snow">
              Frequently Asked Questions
            </h2>
            <p className="mt-2 text-sm text-body dark:text-mist">
              Everything you need to know about our plans and billing.
            </p>
          </div>
          <div className="mt-10 space-y-3.5">
            {faqs.map((faq, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.3, delay: 0.04 * index }}
                className="overflow-hidden rounded-2xl border border-line/80 bg-white/70 shadow-xs backdrop-blur-md transition-all hover:border-primary/40 dark:border-edge/80 dark:bg-onyx/50 dark:hover:border-primary-light/40"
              >
                <button
                  onClick={() => setOpenFaq(openFaq === index ? null : index)}
                  className="flex w-full items-center justify-between p-5 text-left transition-colors"
                >
                  <span className="text-sm font-bold text-heading dark:text-snow">
                    {faq.q}
                  </span>
                  <div className={cn(
                    'flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition-transform duration-200',
                    openFaq === index ? 'rotate-180 bg-primary/10 text-primary dark:bg-primary-light/10 dark:text-primary-light' : 'text-muted dark:text-fog'
                  )}>
                    <ChevronDown className="h-4 w-4" />
                  </div>
                </button>
                <motion.div
                  initial={false}
                  animate={{
                    height: openFaq === index ? 'auto' : 0,
                    opacity: openFaq === index ? 1 : 0,
                  }}
                  transition={{ duration: 0.2 }}
                  className="overflow-hidden"
                >
                  <p className="px-5 pb-5 text-sm leading-relaxed text-body dark:text-mist">
                    {faq.a}
                  </p>
                </motion.div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
