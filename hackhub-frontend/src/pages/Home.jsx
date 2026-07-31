import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  HiRocketLaunch,
  HiScale,
  HiTrophy,
  HiUserGroup,
  HiSparkles,
  HiArrowRight,
  HiCalendar,
  HiGlobeAlt,
  HiAcademicCap,
} from 'react-icons/hi2';
import * as hackathonService from '../services/hackathonService';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import Badge from '../components/common/Badge';
import Loader from '../components/common/Loader';

import { useAuth } from '../hooks/useAuth';

const stats = [
  { label: 'Active Hackathons', value: '50+', icon: HiRocketLaunch },
  { label: 'Registered Builders', value: '3,200+', icon: HiUserGroup },
  { label: 'Projects Submitted', value: '1,450+', icon: HiSparkles },
  { label: 'Total Prize Pool', value: '$100K+', icon: HiTrophy },
];

const features = [
  {
    icon: HiUserGroup,
    title: 'Seamless Team Formation',
    description: 'Invite teammates via email, transfer leadership, and lock in registration with auto-validation.',
  },
  {
    icon: HiScale,
    title: 'Transparent Evaluation',
    description: 'Predefined criteria scoring for judges ensures unbiased, reproducible leaderboard rankings.',
  },
  {
    icon: HiTrophy,
    title: 'Live Public Leaderboard',
    description: 'Real-time status updates and live final rankings once organizers publish official results.',
  },
];

const previousWinners = [
  { team: 'Team Nexus', project: 'AI Medical Triage', hackathon: 'HealthTech Hack 2025', prize: '1st Place · $5,000' },
  { team: 'ByteCrafters', project: 'Decentralized Identity', hackathon: 'Web3 BuildFest', prize: '1st Place · $7,500' },
  { team: 'ZeroCarbon', project: 'EcoGrid Optimizer', hackathon: 'GreenTech Challenge', prize: '1st Place · $4,000' },
];

const testimonials = [
  { quote: 'HackNest made organizing our campus hackathon effortless. Registrations and judging were smooth!', author: 'Priya Sharma', role: 'Campus Organizer' },
  { quote: 'As a participant, finding a team and submitting our GitHub repo with live preview links was seamless.', author: 'Alex Chen', role: 'Full-stack Builder' },
  { quote: 'The structured criterion scoring made evaluating 40+ projects clear and transparent for judges.', author: 'Dr. Marcus Vance', role: 'Hackathon Judge' },
];

const Home = () => {
  const { user } = useAuth();
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const res = await hackathonService.getHackathons();
        setFeatured(res.hackathons || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchFeatured();
  }, []);

  const getDashboardPath = () => {
    if (!user) return '/login';
    if (user.role === 'organizer') return '/organizer/dashboard';
    if (user.role === 'judge') return '/judge/dashboard';
    if (user.role === 'admin') return '/admin/dashboard';
    return '/participant/dashboard';
  };

  return (
    <div className="space-y-20 pb-20">
      {/* 1. Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-brand-50/60 via-slate-50 to-white dark:from-slate-950 dark:via-slate-950 dark:to-slate-900 border-b border-slate-200/80 dark:border-slate-800/80 py-24 sm:py-32 px-4">
        {/* Background Grid Pattern & Ambient Glow */}
        <div className="absolute inset-0 bg-grid-pattern dark:bg-grid-pattern-dark opacity-40 pointer-events-none" />
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-brand-500/10 dark:bg-brand-500/15 rounded-full blur-3xl pointer-events-none" />

        <div className="relative max-w-4xl mx-auto text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-white dark:bg-brand-950/80 text-brand-700 dark:text-brand-300 border border-brand-200 dark:border-brand-800/60 shadow-xs backdrop-blur-md">
            <span className="w-2 h-2 rounded-full bg-brand-500 animate-pulse" />
            <span>Centralized Campus Hackathon Platform</span>
          </div>

          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-[1.1]">
            HackNest — One Platform for <span className="bg-gradient-to-r from-brand-600 to-indigo-500 dark:from-brand-400 dark:to-indigo-300 bg-clip-text text-transparent">Every Hackathon</span>
          </h1>

          <p className="text-slate-600 dark:text-slate-300 max-w-2xl mx-auto text-base sm:text-lg leading-relaxed font-normal">
            Organize events, register teams, manage submissions, and conduct criteria-based judging — all in one centralized SaaS workflow. No spreadsheet chaos.
          </p>

          <div className="flex flex-wrap justify-center gap-4 pt-4">
            {user ? (
              <>
                <Link to={getDashboardPath()}>
                  <Button size="lg" className="shadow-lg shadow-brand-600/30">
                    Go to Dashboard <HiArrowRight className="text-lg ml-1" />
                  </Button>
                </Link>
                {user.role === 'participant' && (
                  <Link to="/participant/team">
                    <Button variant="outline" size="lg">
                      My Team Workspace
                    </Button>
                  </Link>
                )}
              </>
            ) : (
              <>
                <Link to="/signup">
                  <Button size="lg" className="shadow-lg shadow-brand-600/30">
                    Get Started <HiArrowRight className="text-lg ml-1" />
                  </Button>
                </Link>
                <Link to="/login">
                  <Button variant="outline" size="lg">
                    Sign In
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </section>

      {/* 2. Platform Statistics */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
          {stats.map((st) => {
            const Icon = st.icon;
            return (
              <Card key={st.label} variant="interactive" className="text-center py-6">
                <div className="w-10 h-10 mx-auto mb-3 rounded-xl bg-brand-50 dark:bg-brand-950/80 text-brand-600 dark:text-brand-400 flex items-center justify-center text-xl border border-brand-200/50 dark:border-brand-800/40">
                  <Icon />
                </div>
                <p className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white mb-1 tracking-tight">{st.value}</p>
                <p className="text-xs sm:text-sm font-medium text-slate-500 dark:text-slate-400">{st.label}</p>
              </Card>
            );
          })}
        </div>
      </section>

      {/* 3. Featured & Active Events */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex justify-between items-end mb-8">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-brand-600 dark:text-brand-400">Discover Opportunities</span>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mt-1">All Created Hackathons</h2>
          </div>
        </div>

        {loading ? (
          <Loader label="Fetching active hackathons..." />
        ) : featured.length === 0 ? (
          <p className="text-slate-500 dark:text-slate-400 text-center py-12">No created hackathons found right now — check back soon.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {featured.map((h) => (
              <Card key={h._id} variant="interactive" className="flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-start mb-3">
                    <Badge variant="brand">{h.theme}</Badge>
                    <div className="flex items-center gap-1.5">
                      <Badge
                        variant={
                          h.status === 'completed'
                            ? 'success'
                            : h.status === 'ongoing'
                            ? 'info'
                            : 'warning'
                        }
                        className="capitalize"
                      >
                        {h.status}
                      </Badge>
                      <Badge variant={h.mode === 'online' ? 'success' : 'info'}>{h.mode}</Badge>
                    </div>
                  </div>
                  <h3 className="font-bold text-xl text-slate-900 dark:text-white mb-2 leading-snug">{h.title}</h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mb-6 line-clamp-3 leading-relaxed">{h.description}</p>
                </div>
                <Link
                  to={`/hackathons/${h._id}`}
                  className="text-brand-600 dark:text-brand-400 hover:text-brand-700 dark:hover:text-brand-300 text-sm font-semibold flex items-center gap-1.5 pt-3 border-t border-slate-100 dark:border-slate-800"
                >
                  View Details & Register <HiArrowRight className="text-xs" />
                </Link>
              </Card>
            ))}
          </div>
        )}
      </section>

      {/* 4. Why Choose HackNest */}
      <section className="bg-slate-100/60 dark:bg-slate-900/40 border-y border-slate-200/80 dark:border-slate-800/80 py-20 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <Badge variant="brand" className="mb-3">Platform Architecture</Badge>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mb-3">Why Choose HackNest</h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400">Purpose-built to eliminate fragmentation across team formation, submission links, and judging rubrics.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {features.map((f) => {
              const Icon = f.icon;
              return (
                <Card key={f.title} variant="default" className="hover:border-brand-300 dark:hover:border-brand-800 transition-colors">
                  <div className="w-12 h-12 rounded-2xl bg-brand-50 dark:bg-brand-950/80 text-brand-600 dark:text-brand-400 border border-brand-200/60 dark:border-brand-800/40 flex items-center justify-center text-2xl mb-5 shadow-xs">
                    <Icon />
                  </div>
                  <h3 className="font-bold text-lg text-slate-900 dark:text-white mb-2">{f.title}</h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{f.description}</p>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. Previous Winners Hall of Fame */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <Badge variant="warning" className="mb-3">Hall of Fame</Badge>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mb-2">Past Hackathon Winners</h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">Showcasing standout projects built by teams using HackNest.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {previousWinners.map((w) => (
            <Card key={w.team} variant="highlighted">
              <Badge variant="warning" className="mb-3">
                {w.prize}
              </Badge>
              <h3 className="font-bold text-xl text-slate-900 dark:text-white mb-1">{w.project}</h3>
              <p className="text-sm text-brand-600 dark:text-brand-400 font-semibold mb-4">{w.team}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 border-t border-slate-200/80 dark:border-slate-800 pt-3">{w.hackathon}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* 6. Testimonials */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mb-2">What Builders & Organizers Say</h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">Feedback from campus communities using HackNest.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {testimonials.map((t) => (
            <Card key={t.author} className="flex flex-col justify-between">
              <p className="text-sm text-slate-600 dark:text-slate-300 italic mb-6 leading-relaxed">"{t.quote}"</p>
              <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
                <p className="font-bold text-slate-900 dark:text-white text-sm">{t.author}</p>
                <p className="text-xs text-brand-600 dark:text-brand-400 font-medium">{t.role}</p>
              </div>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
};

export default Home;
