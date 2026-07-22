'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import styles from './Header.module.css';

export function Header() {
  const pathname = usePathname();

  return (
    <header className={styles.header}>
      <div className={styles.container}>
        {/* Site Logo/Name */}
        <Link href="/" className={styles.logo}>
          <span className={styles.logoText}>bgcuv</span>
          <span className={styles.logoDot}>.</span>
          <span className={styles.logoSuffix}>bet</span>
        </Link>

        {/* Navigation Links */}
        <nav className={styles.nav}>
          {[
            { href: '/games/pokewordle', label: 'PokéWordle' },
            { href: '/games/lolwordle', label: 'LoLWordle' },
            { href: '/games/lolconnections', label: 'LoL Connections' },
            { href: '/games/pokeconnections', label: 'Poké Connections' },
          ].map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              className={`${styles.navLink} ${pathname === href ? styles.activeLink : ''}`}
            >
              {label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
