import { IconDefinition } from "@fortawesome/fontawesome-svg-core";
import {
  faShieldHalved,
  faNetworkWired,
  faWallet,
  faChalkboardUser,
  faUtensils,
  faListCheck,
  faDesktop,
  faHashtag,
  faBug,
  faCode,
  faDatabase,
  faScrewdriverWrench,
  faPersonRunning,
  faMusic,
  faChessKnight,
  faPlaneDeparture,
  faGamepad,
  faFolder,
  faRobot,
  faHeadset,
  faBriefcase,
  faGraduationCap,
  faTowerObservation,
} from "@fortawesome/free-solid-svg-icons";

// Les données du portfolio référencent leurs icônes par un nom court
// (pour rester indépendantes de FontAwesome) : on les résout ici.
const ICONS: Record<string, IconDefinition> = {
  shield: faShieldHalved,
  network: faNetworkWired,
  wallet: faWallet,
  teacher: faChalkboardUser,
  cook: faUtensils,
  duolist: faListCheck,
  desktop: faDesktop,
  tweet: faHashtag,
  bug: faBug,
  code: faCode,
  database: faDatabase,
  tools: faScrewdriverWrench,
  sport: faPersonRunning,
  music: faMusic,
  chess: faChessKnight,
  travel: faPlaneDeparture,
  tech: faGamepad,
  robot: faRobot,
  assistant: faHeadset,
  briefcase: faBriefcase,
  graduation: faGraduationCap,
  watchtower: faTowerObservation,
};

export function portfolioIcon(name: string): IconDefinition {
  return ICONS[name] ?? faFolder;
}
