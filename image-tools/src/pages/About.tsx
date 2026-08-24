import { motion } from 'framer-motion';
import { useSEO } from '../lib/seo';
import {
  MousePointerClick,
  Zap,
  Shield,
  RefreshCw,
  Monitor,
  Heart,
  Mail,
  MessageCircle,
  MapPin,
} from 'lucide-react';
import { cn } from '../lib/utils';
import { SITE_URL } from '../config/seo';

const stagger = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.08 } },
};

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' as const } },
};

const features = [
  {
    icon: MousePointerClick,
    title: 'Easy to Use',
    description: 'Intuitive interface designed for everyone. No technical knowledge required — just upload, edit, and download.',
    gradient: 'from-violet-500 to-purple-500',
  },
  {
    icon: Zap,
    title: 'Fast Processing',
    description: 'All processing happens in your browser using cutting-edge WebAssembly technology. No server uploads needed.',
    gradient: 'from-amber-500 to-orange-500',
  },
  {
    icon: Shield,
    title: 'Privacy First',
    description: 'Your images never leave your device. Everything runs locally in your browser — zero server uploads.',
    gradient: 'from-emerald-500 to-teal-500',
  },
  {
    icon: RefreshCw,
    title: 'Regular Updates',
    description: 'We constantly add new tools and improve existing ones based on user feedback and emerging technologies.',
    gradient: 'from-blue-500 to-cyan-500',
  },
  {
    icon: Monitor,
    title: 'Cross Platform',
    description: 'Works on any device with a modern browser — desktop, tablet, or mobile. No app installation needed.',
    gradient: 'from-pink-500 to-rose-500',
  },
  {
    icon: Heart,
    title: 'Free Forever',
    description: 'Core tools are completely free with no hidden fees. Upgrade to Pro for advanced features when you need them.',
    gradient: 'from-red-500 to-pink-500',
  },
];

const team = [
  {
    name: 'Sarah Chen',
    role: 'Founder & CEO',
    gradient: 'from-violet-400 to-purple-500',
    bio: 'Passionate about making professional image editing accessible to everyone.',
  },
  {
    name: 'Alex Rivera',
    role: 'Lead Developer',
    gradient: 'from-blue-400 to-cyan-500',
    bio: 'Full-stack developer specializing in browser-based image processing and WebAssembly.',
  },
  {
    name: 'Maya Patel',
    role: 'Design Lead',
    gradient: 'from-pink-400 to-rose-500',
    bio: 'Creating intuitive and beautiful user experiences that make complex tools simple.',
  },
];

export default function About() {
  useSEO({
    title: 'About PixelTools – Free, Private, Browser-Based Image Tools',
    description:
      'Learn about PixelTools - our mission to make professional image editing accessible, private, and free for everyone. All tools run entirely in your browser keeping your data private.',
    keywords: [
      'pixeltools',
      'about pixeltools',
      'free online image tools',
      'privacy-first image editing',
      'browser-based photo editor',
    ],
    path: '/about',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'AboutPage',
      name: 'About PixelTools',
      url: `${SITE_URL}/about`,
      description:
        'PixelTools makes professional image editing accessible, private and free – every tool runs locally in your browser.',
    },
  });

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-purple-600/10 via-blue-600/10 to-indigo-600/10 dark:from-purple-600/20 dark:via-blue-600/20 dark:to-indigo-600/20">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-purple-500/5 via-transparent to-transparent dark:from-purple-400/10" />
        <div className="relative mx-auto max-w-4xl px-4 py-20 text-center sm:px-6 sm:py-28 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 32 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: 'easeOut' as const }}
          >
            <h1 className="text-4xl font-bold tracking-tight text-gray-900 dark:text-white sm:text-5xl lg:text-6xl">
              About{' '}
              <span className="bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
                PixelTools
              </span>
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-gray-600 dark:text-gray-300">
              We&apos;re on a mission to make professional image editing accessible, private, and free for everyone.
              No uploads, no accounts, no limits — just powerful tools that run entirely in your browser.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Mission Section */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center"
          >
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white">Our Mission</h2>
            <p className="mx-auto mt-6 max-w-3xl text-lg leading-relaxed text-gray-600 dark:text-gray-300">
              Everyone deserves access to professional image editing tools. We believe that privacy shouldn&apos;t be a luxury,
              and powerful tools shouldn&apos;t come with a steep learning curve. PixelTools was built to solve both problems —
              providing a comprehensive suite of image tools that run entirely in your browser, keeping your data private
              while delivering professional results.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="bg-gray-50/50 py-16 dark:bg-gray-900/50 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            variants={stagger}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: '-80px' }}
          >
            <motion.div variants={fadeUp} className="text-center">
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white">Why Choose PixelTools</h2>
              <p className="mx-auto mt-3 max-w-2xl text-gray-500 dark:text-gray-400">
                Built with cutting-edge technology and a focus on user experience
              </p>
            </motion.div>

            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {features.map((feature) => (
                <motion.div
                  key={feature.title}
                  variants={fadeUp}
                  className={cn(
                    'rounded-2xl border p-6',
                    'border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900',
                    'transition-all hover:shadow-lg hover:shadow-gray-200/50 dark:hover:shadow-zinc-800/50'
                  )}
                >
                  <div
                    className={cn(
                      'flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br',
                      feature.gradient
                    )}
                  >
                    <feature.icon className="h-6 w-6 text-white" />
                  </div>
                  <h3 className="mt-4 text-lg font-semibold text-gray-900 dark:text-white">
                    {feature.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-gray-500 dark:text-gray-400">
                    {feature.description}
                  </p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Team Section */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <motion.div
            variants={stagger}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: '-80px' }}
          >
            <motion.div variants={fadeUp} className="text-center">
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white">Meet the Team</h2>
              <p className="mx-auto mt-3 max-w-2xl text-gray-500 dark:text-gray-400">
                The people behind PixelTools
              </p>
            </motion.div>

            <div className="mt-12 grid gap-8 sm:grid-cols-3">
              {team.map((member) => (
                <motion.div
                  key={member.name}
                  variants={fadeUp}
                  className={cn(
                    'rounded-2xl border p-6 text-center',
                    'border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900',
                    'transition-all hover:shadow-lg hover:shadow-gray-200/50 dark:hover:shadow-zinc-800/50'
                  )}
                >
                  {/* Avatar */}
                  <div
                    className={cn(
                      'mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br',
                      member.gradient
                    )}
                  >
                    <span className="text-2xl font-bold text-white">
                      {member.name.split(' ').map((n) => n[0]).join('')}
                    </span>
                  </div>
                  <h3 className="mt-4 text-lg font-semibold text-gray-900 dark:text-white">
                    {member.name}
                  </h3>
                  <p className="text-sm font-medium text-violet-600 dark:text-violet-400">
                    {member.role}
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-gray-500 dark:text-gray-400">
                    {member.bio}
                  </p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Contact Section */}
      <section className="bg-gray-50/50 py-16 dark:bg-gray-900/50 sm:py-20">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center"
          >
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white">Get in Touch</h2>
            <p className="mx-auto mt-3 max-w-xl text-gray-500 dark:text-gray-400">
              Have questions, feedback, or need support? We&apos;d love to hear from you.
            </p>

            <div className="mt-10 grid gap-6 sm:grid-cols-3">
              <div
                className={cn(
                  'rounded-2xl border p-6',
                  'border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900'
                )}
              >
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-violet-100 dark:bg-violet-900/30">
                  <Mail className="h-6 w-6 text-violet-600 dark:text-violet-400" />
                </div>
                <h3 className="mt-4 text-sm font-semibold text-gray-900 dark:text-white">
                  Email Us
                </h3>
                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                  hello@pixeltools.app
                </p>
              </div>

              <div
                className={cn(
                  'rounded-2xl border p-6',
                  'border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900'
                )}
              >
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 dark:bg-blue-900/30">
                  <MessageCircle className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                </div>
                <h3 className="mt-4 text-sm font-semibold text-gray-900 dark:text-white">
                  Live Chat
                </h3>
                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                  Available Mon-Fri, 9am-6pm
                </p>
              </div>

              <div
                className={cn(
                  'rounded-2xl border p-6',
                  'border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900'
                )}
              >
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-100 dark:bg-emerald-900/30">
                  <MapPin className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
                </div>
                <h3 className="mt-4 text-sm font-semibold text-gray-900 dark:text-white">
                  Location
                </h3>
                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                  San Francisco, CA
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
