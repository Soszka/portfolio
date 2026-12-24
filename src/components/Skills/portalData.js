import { technologyIcons } from '../Splash/technologyIcons';
import { faLightbulb, faPeopleGroup, faComments, faPuzzlePiece, faCompass, faListCheck } from '@fortawesome/free-solid-svg-icons';

const select = names => names.map(name => technologyIcons.find(icon => icon.name === name));
const soft = (name, brandIcon) => ({ name, brandIcon, color: '#ff8ac7' });
export const chapters = [
  { id: 'frontend', title: 'Frontend', color: '#29c9ff', rgb: '41, 201, 255',
    icons: select(['Angular', 'Angular Material', 'TypeScript', 'RxJS', 'JavaScript', 'Node.js', 'Sass', 'HTML5', 'CSS3', 'NgRx']) },
  { id: 'backend', title: 'Backend', color: '#b594ff', rgb: '181, 148, 255',
    icons: select(['Java', 'Spring', 'PostgreSQL', 'Hibernate', 'Maven', 'JUnit 5']) },
  { id: 'ciCd', title: 'CI/CD', color: '#44ecc5', rgb: '68, 236, 197',
    icons: select(['Docker', 'Jenkins', 'GitHub Actions', 'Git', 'GitHub', 'Nginx', 'Webpack']) },
  { id: 'tools', title: 'Narzędzia', enTitle: 'Tools', color: '#ffca72', rgb: '255, 202, 114',
    icons: select(['IntelliJ IDEA', 'Git', 'GitHub', 'Webpack', 'Playwright', 'Maven']) },
  { id: 'soft', title: 'Umiejętności miękkie', enTitle: 'Soft skills', color: '#ff8ac7', rgb: '255, 138, 199',
    icons: [soft('Kreatywność', faLightbulb), soft('Współpraca', faPeopleGroup), soft('Komunikacja', faComments),
      soft('Rozwiązywanie problemów', faPuzzlePiece), soft('Adaptacja', faCompass), soft('Organizacja', faListCheck)] },
];
export const copy = {
  pl: {
    skills: 'Umiejętności', language: 'Switch to English', skip: 'Przejdź do treści',
    introText: 'Łączę frontend, backend i automatyzację, tworząc nowoczesne aplikacje webowe. Korzystam z technologii wspierających cały proces — od interfejsu po wdrożenie.',
    frontend: 'Tworzę aplikacje w nowoczesnym Angularze. Skupiam się na przejrzystej architekturze, wydajności i intuicyjnych interfejsach użytkownika.',
    backend: 'Tworzę logikę biznesową i REST API w Spring Boot, wykorzystując PostgreSQL do zarządzania danymi. Stawiam na czytelną architekturę i niezawodność rozwiązań.',
    ciCd: 'Pracowałem z Jenkinsem, Azure DevOps i GitHub Actions, wspierając automatyzację budowania, testowania i wdrażania aplikacji.',
    tools: 'Dobieram narzędzia do potrzeb projektu, usprawniając codzienną pracę, zarządzanie kodem, debugowanie i automatyzację.',
    soft: 'Współpracuję w międzynarodowym zespole, komunikując się na co dzień po angielsku. Cenię samodzielność, odpowiedzialność i skuteczną współpracę.',
  },
  en: {
    skills: 'Skills', language: 'Zmień na polski', skip: 'Skip to content',
    introText: 'I combine frontend, backend and automation to build modern web applications. I use technologies that support the entire process, from the user interface to deployment.',
    frontend: 'I build applications with modern Angular. I focus on clear architecture, performance and intuitive user interfaces.',
    backend: 'I build business logic and REST APIs with Spring Boot and manage data with PostgreSQL. I focus on clear architecture and reliability.',
    ciCd: 'I’ve worked with Jenkins, Azure DevOps and GitHub Actions to help automate application builds, testing and deployment.',
    tools: 'I choose tools that suit each project and make day-to-day development, code management, debugging and automation easier.',
    soft: 'I work in an international team and communicate in English every day. I value independence, responsibility and effective collaboration.',
  },
};
export const clamp = (value, min = 0, max = 1) => Math.max(min, Math.min(max, value));
export const smooth = value => { const x = clamp(value); return x * x * (3 - 2 * x); };
export const ranges = [[0, .12], [.12, .29], [.29, .46], [.46, .63], [.63, .80], [.80, 1.02]];
export function chapterAt(progress) {
  const index = ranges.findIndex(([, end]) => progress < end);
  return index < 0 ? chapters.length : index;
}
export function flightPhase(progress, chapter) {
  const [start, end] = ranges[chapter];
  const local = clamp((progress - start) / (end - start));
  if (chapter === 0) {
    const sink = smooth((local - .05) / .92);
    return { local, arrival: 1, departure: sink, scale: 1 - sink * .98, opacity: 1 - smooth((local - .72) / .28), description: 1 - smooth(local / .42) };
  }
  const arrival = smooth(local / .24);
  const departure = chapter === chapters.length ? 0 : smooth((local - .34) / .66);
  return { local, arrival, departure, scale: .045 + arrival * .955 + departure * 2.4,
    opacity: smooth(local / .08) * (1 - departure),
    description: smooth((local - .14) / .16) * (chapter === chapters.length ? 1 : 1 - smooth((local - .40) / .50)) };
}
