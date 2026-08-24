import { Link } from 'react-router-dom';
import { Aperture, Play, Globe, Camera, Code2 } from 'lucide-react';

const toolLinks = [
  { label: 'Compress Images', href: '/tools?category=compress' },
  { label: 'Resize Images', href: '/tools?category=resize' },
  { label: 'Convert Formats', href: '/tools?category=convert' },
  { label: 'Edit Images', href: '/tools?category=edit' },
  { label: 'Enhance Images', href: '/tools?category=enhance' },
  { label: 'Remove Background', href: '/tools?category=background' },
  { label: 'AI Tools', href: '/tools?category=ai' },
];

const resourceLinks = [
  { label: 'Blog', href: '/blog' },
  { label: 'Guides', href: '/guides' },
  { label: 'FAQ', href: '/faq' },
  { label: 'Help Center', href: '/help' },
];

const companyLinks = [
  { label: 'About Us', href: '/about' },
  { label: 'Contact', href: '/contact' },
  { label: 'Privacy Policy', href: '/privacy' },
  { label: 'Terms of Service', href: '/terms' },
];

const socialLinks = [
  { label: 'YouTube', href: '#', icon: Play },
  { label: 'Facebook', href: '#', icon: Globe },
  { label: 'Instagram', href: '#', icon: Camera },
  { label: 'X', href: '#', icon: () => (
    <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  ) },
  { label: 'GitHub', href: '#', icon: Code2 },
];

export default function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-line bg-parchment dark:border-edge dark:bg-coal">
      {/* Aurora accent */}
      <div className="pointer-events-none absolute -top-24 left-1/2 h-48 w-[36rem] -translate-x-1/2 rounded-full bg-primary/15 blur-3xl dark:bg-primary/20" />

      <div className="relative mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        {/* Top Section */}
        <div className="grid grid-cols-2 gap-10 md:grid-cols-4 lg:gap-12">
          {/* Brand column */}
          <div className="col-span-2 md:col-span-1">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-primary via-primary-light to-accent shadow-[0_4px_16px_-4px_rgb(108_71_255/0.6)]">
                <Aperture className="h-5 w-5 text-white" />
              </div>
              <span className="font-display text-lg font-extrabold tracking-tight text-heading dark:text-snow">
                Pixel<span className="text-prism">Tools</span>
              </span>
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-body dark:text-mist">
              Every image tool you need, in one beautifully fast workspace.
            </p>
          </div>

          {/* Tools */}
          <div>
            <h3 className="mb-4 text-xs font-bold uppercase tracking-widest text-muted dark:text-fog">Tools</h3>
            <ul className="space-y-2.5">
              {toolLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    to={link.href}
                    className="text-sm text-body transition-colors hover:text-primary dark:text-mist dark:hover:text-primary-light"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h3 className="mb-4 text-xs font-bold uppercase tracking-widest text-muted dark:text-fog">Resources</h3>
            <ul className="space-y-2.5">
              {resourceLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    to={link.href}
                    className="text-sm text-body transition-colors hover:text-primary dark:text-mist dark:hover:text-primary-light"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company + Social */}
          <div>
            <h3 className="mb-4 text-xs font-bold uppercase tracking-widest text-muted dark:text-fog">Company</h3>
            <ul className="space-y-2.5">
              {companyLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    to={link.href}
                    className="text-sm text-body transition-colors hover:text-primary dark:text-mist dark:hover:text-primary-light"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>

            <div className="mt-6 flex items-center gap-2">
              {socialLinks.map((link) => {
                const Icon = link.icon;
                return (
                  <a
                    key={link.label}
                    href={link.href}
                    aria-label={link.label}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex h-9 w-9 items-center justify-center rounded-xl border border-line text-body transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:text-primary dark:border-edge dark:text-mist dark:hover:border-primary-light/40 dark:hover:text-primary-light"
                  >
                    <Icon className="h-4 w-4" />
                  </a>
                );
              })}
            </div>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-line pt-7 dark:border-edge sm:flex-row">
          <p className="text-xs text-muted dark:text-fog">
            &copy; {new Date().getFullYear()} PixelTools. All rights reserved.
          </p>
          <p className="flex items-center gap-1.5 text-xs text-muted dark:text-fog">
            Crafted for creators
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-gradient-to-r from-primary to-accent" />
          </p>
        </div>
      </div>
    </footer>
  );
}
