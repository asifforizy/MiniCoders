import Link from 'next/link'
import { Mail } from 'lucide-react'

import type { GetMeResponse } from '@/utils/types'

const quickLinks = [
    { label: 'Home', href: '/' },
    { label: 'Services', href: '/services' },
    { label: 'Contact', href: '/contact' },
]

const baseLearnLinks = [
    { label: 'All courses', href: '/learn' },
    { label: 'Problems', href: '/problems' },
    { label: 'Games', href: '/games' },
]

const legalLinks = [
    { label: 'Privacy Policy', href: '/privacy' },
    { label: 'Terms & Conditions', href: '/terms' },
]

type FooterProps = {
    user: GetMeResponse
}

function dashboardHrefFor(role: 'SUPER_ADMIN' | 'ADMIN' | 'KIDS') {
    if (role === 'SUPER_ADMIN') return '/super-admin/dashboard'
    if (role === 'ADMIN') return '/admin/dashboard'
    return '/dashboard'
}

export function Footer({ user }: FooterProps) {
    const role = user.success ? user.data.role : null

    // Dashboard only exists for signed-in users, and the URL depends on the role.
    const learnLinks = role
        ? [
              ...baseLearnLinks,
              { label: 'Dashboard', href: dashboardHrefFor(role) },
          ]
        : baseLearnLinks

    return (
        <footer className="border-t border-border bg-card">
            <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
                <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="space-y-4">
                        <Link href="/" className="text-2xl font-bold">
                            <span className="text-gradient-brand">MiniCoders</span>
                        </Link>
                        <p className="max-w-xs text-sm text-muted-foreground">
                            A fun place for kids to learn coding by solving
                            problems, earning points and growing every day.
                        </p>
                        <a
                            href="mailto:support@minicoders.com"
                            className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-brand-purple-text"
                        >
                            <Mail className="size-4" />
                            support@minicoders.com
                        </a>
                    </div>

                    <div>
                        <h3 className="mb-4 text-sm font-bold text-foreground">Quick Links</h3>
                        <ul className="space-y-3">
                            {quickLinks.map((item) => (
                                <li key={item.href}>
                                    <Link
                                        href={item.href}
                                        className="text-sm text-muted-foreground transition-colors hover:text-brand-purple-text"
                                    >
                                        {item.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div>
                        <h3 className="mb-4 text-sm font-bold text-foreground">Learn</h3>
                        <ul className="space-y-3">
                            {learnLinks.map((item) => (
                                <li key={item.href}>
                                    <Link
                                        href={item.href}
                                        className="text-sm text-muted-foreground transition-colors hover:text-brand-purple-text"
                                    >
                                        {item.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div>
                        <h3 className="mb-4 text-sm font-bold text-foreground">Legal</h3>
                        <ul className="space-y-3">
                            {legalLinks.map((item) => (
                                <li key={item.href}>
                                    <Link
                                        href={item.href}
                                        className="text-sm text-muted-foreground transition-colors hover:text-brand-purple-text"
                                    >
                                        {item.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>

                <div className="mt-10 border-t pt-6 text-center text-sm text-muted-foreground">
                    © 2026 MiniCoders. All rights reserved.
                </div>
            </div>
        </footer>
    )
}
