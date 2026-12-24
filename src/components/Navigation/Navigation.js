import LanguageButton from './LanguageButton';
import styles from './Navigation.module.scss';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import clsx from 'clsx';
import Button from '@mui/material/Button';
import Snackbar from '@mui/material/Snackbar';
import { faFileLines, faXmark } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useTranslation } from 'react-i18next';
import usePortalNavigation from '../Skills/usePortalNavigation';
import { warmSkills } from '../Skills/preloadSkills';
import BrandLogo from '../Experience/BrandLogo';
import { requestContactScroll } from '../Experience/events';

const Navigation = ({ cinematic = false }) => {
  const enterPortal = usePortalNavigation();
  const location = useLocation();
  const [menuClosed, setMenuClosed] = useState(true);
  const [resumeNotice, setResumeNotice] = useState(0);
  const resumeButton = useRef(null);
  const { t, i18n } = useTranslation();
  const currentLang = (i18n.resolvedLanguage || i18n.language || 'pl')
    .slice(0, 2)
    .toLowerCase();

  useEffect(() => {
    setResumeNotice(0);
    const handleResize = () => {
      const currentWidth = window.innerWidth;
      if (currentWidth <= 1200) {
        setMenuClosed(true);
      } else {
        setMenuClosed(false);
      }
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, [location.pathname]);

  useEffect(() => {
    window.dispatchEvent(
      new CustomEvent('portfolio:navigation-toggle', {
        detail: { open: !menuClosed },
      })
    );
  }, [menuClosed]);

  useEffect(
    () => () => {
      window.dispatchEvent(
        new CustomEvent('portfolio:navigation-toggle', {
          detail: { open: false },
        })
      );
    },
    []
  );

  const dismissResumeNotice = (event) => {
    setResumeNotice(0);
    if (event?.target?.closest?.(`.${styles.resumeToast}`)) resumeButton.current?.focus();
  };

  const navItems = [
    {
      translationKey: 'navigation.link.home',
      to: '/',
      isNavLink: true,
    },
    {
      translationKey: 'navigation.link.skills',
      to: '/skills',
      isNavLink: true,
    },
    {
      translationKey: 'navigation.link.contact',
      to: '/#contact',
      isSectionLink: true,
    },
    {
      translationKey: 'navigation.link.github',
      href: 'https://github.com/Soszka',
      isNavLink: false,
      external: true,
    },
    {
      translationKey: 'navigation.link.resume',
      isButton: true,
    },
  ];

  return (
    <nav
      data-menu-open={!menuClosed}
      className={clsx(
        menuClosed ? styles.closed : styles.open,
        location.pathname === '/skills' &&
          styles.activeProjects
      )}
    >
      <div className={styles.home}>
        <BrandLogo />
        <BrandLogo aria-label="bartlomiejsocha.pl">BS</BrandLogo>
      </div>
      <button
        type="button"
        className={styles.menu}
        aria-label="Menu"
        aria-expanded={!menuClosed}
        onClick={() => setMenuClosed(!menuClosed)}
      >
        {menuClosed ? (
          <>
            <span></span>
            <span></span>
            <span></span>
          </>
        ) : (
          <div className={styles.closeIcon}>
            <span></span>
            <span></span>
          </div>
        )}
      </button>
      <ul className={clsx(styles.links, menuClosed && styles.closed)}>
        {navItems.map((item, index) => {
          if (item.isSectionLink) {
            return <li key={index}><Link to={item.to} onClick={event => {
              if (window.innerWidth <= 1200) setMenuClosed(true);
              requestContactScroll(event);
            }}>{t(item.translationKey)}</Link></li>;
          } else if (item.isButton) {
            return (
              <li key={index}>
                <Button
                  ref={resumeButton}
                  type="button"
                  className={styles.resume}
                  data-resume-trigger
                  onClick={() => setResumeNotice(notice => notice + 1)}
                >
                  {t(item.translationKey)}
                </Button>
              </li>
            );
          } else if (item.isNavLink) {
            return (
              <li key={index}>
                <NavLink
                  className={({ isActive }) =>
                    isActive ? styles.linkActive : undefined
                  }
                  to={item.to}
                  onClick={item.to === '/skills' ? enterPortal : undefined}
                  onPointerEnter={item.to === '/skills' ? warmSkills : undefined}
                  onFocus={item.to === '/skills' ? warmSkills : undefined}
                >
                  {t(item.translationKey)}
                </NavLink>
              </li>
            );
          } else {
            return (
              <li key={index}>
                <a
                  href={item.href}
                  rel="noreferrer"
                  target={item.external ? '_blank' : '_self'}
                >
                  {t(item.translationKey)}
                </a>
              </li>
            );
          }
        })}
        {cinematic ? <li className={styles.languageText}>
          <button type="button" aria-pressed={currentLang === 'pl'} onClick={() => i18n.changeLanguage('pl')}>PL</button>
          <span aria-hidden="true">/</span>
          <button type="button" aria-pressed={currentLang === 'en'} onClick={() => i18n.changeLanguage('en')}>EN</button>
        </li> : <li className={styles.flagIconButton}>
          <LanguageButton />
        </li>}
      </ul>
      <div className={styles.flagIconContainer}>
        <LanguageButton />
      </div>
      {resumeNotice > 0 && createPortal(
        <Snackbar
          key={resumeNotice}
          open
          autoHideDuration={7000}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
          onClose={(event, reason) => {
            if (reason !== 'clickaway') dismissResumeNotice(event);
          }}
          sx={{
            bottom: 'max(1rem, env(safe-area-inset-bottom))',
            right: 'max(1rem, env(safe-area-inset-right))',
            left: 'max(1rem, env(safe-area-inset-left))',
            pointerEvents: 'none',
          }}
        >
          <div className={styles.resumeToast}>
            <span className={styles.resumeToastIcon} aria-hidden="true"><FontAwesomeIcon icon={faFileLines} /></span>
            <div role="status">
              <strong>{t('navigation.resumeNotice.title')}</strong>
              <p>{t('navigation.resumeNotice.message')}</p>
            </div>
            <button type="button" className={styles.resumeToastClose} onClick={dismissResumeNotice}
              aria-label={t('navigation.resumeNotice.dismiss')}>
              <FontAwesomeIcon icon={faXmark} aria-hidden="true" />
            </button>
          </div>
        </Snackbar>,
        document.body
      )}
    </nav>
  );
};

export default Navigation;
