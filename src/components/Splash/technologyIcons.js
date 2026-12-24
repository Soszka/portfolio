import angularIcon from '../../assets/ProjectsPhotos/angularIcon.webp';
import cssIcon from '../../assets/ProjectsPhotos/cssIcon.webp';
import firebaseIcon from '../../assets/ProjectsPhotos/firebaseIcon.webp';
import gitIcon from '../../assets/ProjectsPhotos/gitIcon.webp';
import htmlIcon from '../../assets/ProjectsPhotos/htmlIcon.webp';
import javaScriptIcon from '../../assets/ProjectsPhotos/javaScriptIcon.webp';
import ngrxIcon from '../../assets/ProjectsPhotos/ngrxIcon.webp';
import rxjsIcon from '../../assets/ProjectsPhotos/rxjsIcon.webp';
import sassIcon from '../../assets/ProjectsPhotos/sassIcon.webp';
import typeScriptIcon from '../../assets/ProjectsPhotos/typeScriptIcon.webp';
import webpackIcon from '../../assets/ProjectsPhotos/webpackIcon.webp';
import javaIcon from '../../assets/TechIcons/java.webp';
import springIcon from '../../assets/TechIcons/spring.webp';
import dockerIcon from '../../assets/TechIcons/docker.webp';
import postgresqlIcon from '../../assets/TechIcons/postgresql.webp';
import angularMaterialMark from '../../assets/ProjectsPhotos/angularMaterialIcon.png';
import githubWorkflow from '../../assets/TechIcons/github-workflow.svg';
import intellijMark from '../../assets/TechIcons/intellij-idea-mark.svg';
import jenkinsLogo from '../../assets/TechIcons/jenkins.png';
import junitLogo from '../../assets/TechIcons/junit5-logo.png';
import mavenFeathers from '../../assets/TechIcons/maven-feathers.png';
import nodejsMark from '../../assets/TechIcons/nodejs-mark.svg';
import { faGithub } from '@fortawesome/free-brands-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

const PlaywrightIcon = () => (
  <svg viewBox="0 0 100 100" aria-hidden="true">
    <path
      fill="#2ead66"
      d="M12 21c16 5 31 4 44-2l5 45c-4 18-15 29-31 30C16 86 9 71 10 55l2-34Z"
    />
    <path
      fill="#d64b78"
      d="M43 13c16 7 31 8 46 4l-4 40C79 73 68 82 53 83 41 73 36 60 37 45l6-32Z"
    />
    <path fill="#fff" d="M52 35c5-5 10-5 15 0-5 4-10 4-15 0Zm8 28c8 1 14-2 19-9-2 12-8 18-18 18-8-1-14-6-17-15 5 4 10 6 16 6Z" />
    <circle cx="28" cy="45" r="4" fill="#fff" />
  </svg>
);

const HibernateIcon = () => (
  <svg viewBox="0 0 100 100" aria-hidden="true">
    <path fill="#bcae79" d="m19 12 20 12v52L19 88 5 79V21l14-9Zm62 0 14 9v58l-14 9-20-12V24l20-12Z" />
    <path fill="#59666c" d="M35 24h31l-8 14H35V24Zm7 38h23v14H34l8-14Z" />
  </svg>
);

const NginxIcon = () => (
  <svg viewBox="0 0 100 100" aria-hidden="true">
    <path fill="#15a34a" d="M50 4 90 27v46L50 96 10 73V27L50 4Z" />
    <path fill="#fff" d="M29 72V28h9l24 28V28h10v44h-9L39 44v28H29Z" />
  </svg>
);


export const intellijIdeaIcon = {
  name: 'IntelliJ IDEA',
  src: intellijMark,
  attribution: 'Copyright © 2026 JetBrains s.r.o. IntelliJ IDEA and the IntelliJ IDEA logo are trademarks of JetBrains s.r.o.',
  color: '#f376a7',
  size: 51,
  upright: true,
};

export const technologyOrbitCenter = { x: .5, y: .49 };

const tiltRadians = -9 * Math.PI / 180;
export const technologyOrbitTilt = {
  cos: Math.cos(tiltRadians),
  sin: Math.sin(tiltRadians),
};

// Leave more room near the portrait and place the largest logos on the outside.
export const technologyOrbitLanes = [
  {
    x: .225, y: .205, depth: .82, start: .29,
    icons: [
      { name: 'Sass', src: sassIcon, color: '#f06ca9', size: 50 },
      { name: 'Firebase', src: firebaseIcon, color: '#ffbd32', size: 45 },
      { name: 'Webpack', src: webpackIcon, color: '#72c7ff', size: 49 },
      { name: 'GitHub Actions', src: githubWorkflow, color: '#70aaff', size: 48 },
      { name: 'Hibernate', component: HibernateIcon, color: '#bcae79', size: 49 },
      { name: 'Nginx', component: NginxIcon, color: '#15a34a', size: 49 },
      { name: 'JUnit 5', src: junitLogo, color: '#3ab57b', size: 46, upright: true },
    ],
  },
  {
    x: .329, y: .298, depth: .93, start: .47,
    icons: [
      { name: 'HTML5', src: htmlIcon, color: '#ff6a2f', size: 48 },
      { name: 'NgRx', src: ngrxIcon, color: '#9a28c8', size: 49 },
      { name: 'Maven', src: mavenFeathers, color: '#e34f79', size: 50, attribution: 'Apache Maven artwork by The Apache Software Foundation.', upright: true },
      { name: 'Angular Material', src: angularMaterialMark, color: '#ff9f3f', size: 47, upright: true },
      { name: 'Node.js', src: nodejsMark, color: '#6cc75d', size: 48, attribution: 'Node.js® is a trademark of the OpenJS Foundation.', upright: true },
      intellijIdeaIcon,
      { name: 'Git', src: gitIcon, color: '#ff6544', size: 46 },
      { name: 'RxJS', src: rxjsIcon, color: '#ed1493', size: 49 },
      { name: 'CSS3', src: cssIcon, color: '#4c8cff', size: 46 },
    ],
  },
  {
    x: .432, y: .407, depth: 1.03, start: .20,
    icons: [
      { name: 'Angular', src: angularIcon, color: '#f628a8', size: 60 },
      { name: 'TypeScript', src: typeScriptIcon, color: '#4c9cff', size: 60 },
      { name: 'Spring', src: springIcon, color: '#78dc42', size: 60 },
      { name: 'Java', src: javaIcon, color: '#ff6b2d', size: 60 },
      { name: 'Docker', src: dockerIcon, color: '#24c7ff', size: 55 },
      { name: 'JavaScript', src: javaScriptIcon, color: '#ffe43b', size: 60 },
      { name: 'PostgreSQL', src: postgresqlIcon, color: '#58a9f8', size: 53 },
      { name: 'GitHub', brandIcon: faGithub, color: '#ffffff', size: 47 },
      { name: 'Playwright', component: PlaywrightIcon, color: '#2ead66', size: 51 },
      { name: 'Jenkins', src: jenkinsLogo, color: '#e7645d', size: 50, attribution: 'Jenkins logo by Frontside for the Jenkins project (CC BY-SA 3.0). Jenkins® is a registered trademark of LF Charities Inc.', upright: true },
    ],
  },
];

export const technologyIcons = technologyOrbitLanes.flatMap(({ icons, start }, lane) =>
  icons.map((icon, slot) => ({
    ...icon,
    lane,
    orbitAngle: start + slot / icons.length * Math.PI * 2 - Math.PI / 2,
  }))
);

export function technologyOrbitScale(width, height) {
  return Math.max(.44, Math.min(width / 720, height / 620) * 1.08);
}

export function TechnologyGlyph({ icon }) {
  const Component = icon.component;
  if (icon.src) return <img src={icon.src} alt="" title={icon.attribution} />;
  if (icon.brandIcon) return <FontAwesomeIcon icon={icon.brandIcon} aria-hidden="true" />;
  return Component ? <Component /> : null;
}
