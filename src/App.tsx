import { HashRouter, NavLink, Route, Routes } from 'react-router-dom';
import { DSAHome } from './screens/DSAHome';
import { PatternView } from './screens/PatternView';
import { ProblemView } from './screens/ProblemView';
import { Playground } from './screens/Playground';
import { CoreHome } from './screens/CoreHome';
import { TopicView } from './screens/TopicView';
import { Projects } from './screens/Projects';
import { ProjectView } from './screens/ProjectView';
import { Behavioural } from './screens/Behavioural';
import { Companies } from './screens/Companies';
import { Calendar } from './screens/Calendar';
import { SettingsScreen } from './screens/Settings';
import {
  IconBook,
  IconBriefcase,
  IconCalendar,
  IconChat,
  IconCode,
  IconLayers,
} from './components/Icons';

// "HR" rather than "Behavioural" — it is what campus placements actually call
// that round, and it fits the tab at six items across.
const NAV = [
  { to: '/', label: 'DSA', Icon: IconCode, end: true },
  { to: '/core', label: 'Core', Icon: IconBook, end: false },
  { to: '/projects', label: 'Projects', Icon: IconLayers, end: false },
  { to: '/behavioural', label: 'HR', Icon: IconChat, end: false },
  { to: '/companies', label: 'Companies', Icon: IconBriefcase, end: false },
  { to: '/calendar', label: 'Calendar', Icon: IconCalendar, end: false },
];

export default function App() {
  return (
    <HashRouter>
      <div className="app-scroll">
        <Routes>
          <Route path="/" element={<DSAHome />} />
          <Route path="/pattern/:id" element={<PatternView />} />
          <Route path="/problem/:id" element={<ProblemView />} />
          <Route path="/playground" element={<Playground />} />
          <Route path="/core" element={<CoreHome />} />
          <Route path="/core/:id" element={<TopicView />} />
          <Route path="/projects" element={<Projects />} />
          <Route path="/projects/:id" element={<ProjectView />} />
          <Route path="/behavioural" element={<Behavioural />} />
          <Route path="/companies" element={<Companies />} />
          <Route path="/calendar" element={<Calendar />} />
          <Route path="/settings" element={<SettingsScreen />} />
          <Route path="*" element={<DSAHome />} />
        </Routes>
      </div>

      <nav className="nav">
        {NAV.map(({ to, label, Icon, end }) => (
          <NavLink key={to} to={to} end={end}>
            <Icon />
            {label}
          </NavLink>
        ))}
      </nav>
    </HashRouter>
  );
}
