import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  HiSparkles,
  HiUserGroup,
  HiTrophy,
  HiDocumentCheck,
  HiAcademicCap,
  HiArrowRight,
  HiCheckCircle,
  HiExclamationCircle,
  HiCodeBracket,
  HiGlobeAlt,
} from 'react-icons/hi2';
import * as participantService from '../../../services/participantService';
import Card from '../../../components/common/Card';
import Button from '../../../components/common/Button';
import Loader from '../../../components/common/Loader';
import Badge from '../../../components/common/Badge';
import PageHeader from '../../../components/common/PageHeader';
import CountdownTimer from '../../../components/dashboard/CountdownTimer';
import CertificateModal from '../../../components/dashboard/CertificateModal';
import { useToast } from '../../../hooks/useToast';

const ParticipantDashboard = () => {
  const { showToast } = useToast();
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedCertificate, setSelectedCertificate] = useState(null);

  const fetchDashboard = async () => {
    setLoading(true);
    try {
      const res = await participantService.getParticipantDashboardData();
      setDashboardData(res.data);
    } catch (err) {
      console.error(err);
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleOpenCertificate = async (hackathonId) => {
    try {
      const res = await participantService.getCertificateData(hackathonId);
      setSelectedCertificate(res.certificate);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  if (loading) return <Loader label="Loading participant overview..." />;

  const events = dashboardData?.registeredEvents || [];
  const teams = dashboardData?.teams || [];
  const submissions = dashboardData?.submissions || [];
  const reviews = dashboardData?.reviews || [];
  const actionItems = dashboardData?.actionItems || [];

  const activeTeam = teams.length > 0 ? teams[0] : null;
  const activeSubmission = submissions.length > 0 ? submissions[0] : null;

  // Filter team members so leader isn't duplicated
  const leaderId = activeTeam?.leader?._id || activeTeam?.leader;
  const teamMembers = (activeTeam?.members || []).filter(
    (m) => (m._id || m) !== leaderId && m.email !== activeTeam?.leader?.email
  );

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-12">
      {/* 1. Header with Explore Hackathons Action */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-200/80 dark:border-slate-800 pb-6">
        <div>
          <PageHeader
            title="Participant Overview"
            description="Track your registered hackathons, active team workspace, project submissions, and judge evaluations."
            className="!mb-0"
          />
        </div>
        <Link to="/">
          <Button size="lg" className="shadow-lg shadow-brand-600/30 gap-2 shrink-0">
            <HiSparkles className="text-xl" /> Explore Hackathons
          </Button>
        </Link>
      </div>

      {/* 2. Key Metrics Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card variant="interactive" className="p-5 flex items-center gap-4 text-left">
          <div className="p-3 rounded-2xl bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 shrink-0">
            <HiTrophy className="text-2xl" />
          </div>
          <div>
            <p className="text-2xl font-black text-slate-900 dark:text-white tracking-tight leading-none mb-1">{events.length}</p>
            <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider leading-none">Registered Events</p>
          </div>
        </Card>
        <Card variant="interactive" className="p-5 flex items-center gap-4 text-left">
          <div className="p-3 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 shrink-0">
            <HiUserGroup className="text-2xl" />
          </div>
          <div>
            <p className="text-base font-bold text-emerald-600 dark:text-emerald-400 tracking-tight leading-none mb-1 truncate max-w-[120px]">
              {activeTeam ? activeTeam.name : 'No Team'}
            </p>
            <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider leading-none">Active Team</p>
          </div>
        </Card>
        <Card variant="interactive" className="p-5 flex items-center gap-4 text-left">
          <div className="p-3 rounded-2xl bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 shrink-0">
            <HiDocumentCheck className="text-2xl" />
          </div>
          <div>
            <p className="text-2xl font-black text-amber-600 dark:text-amber-400 tracking-tight leading-none mb-1">{submissions.length}</p>
            <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider leading-none">Submissions</p>
          </div>
        </Card>
        <Card variant="interactive" className="p-5 flex items-center gap-4 text-left">
          <div className="p-3 rounded-2xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 shrink-0">
            <HiAcademicCap className="text-2xl" />
          </div>
          <div>
            <p className="text-2xl font-black text-rose-600 dark:text-rose-400 tracking-tight leading-none mb-1">{reviews.length}</p>
            <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider leading-none">Evaluations Received</p>
          </div>
        </Card>
      </div>

      {/* 3. Action Notifications */}
      {actionItems.length > 0 && (
        <div className="space-y-3">
          <span className="text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 flex items-center gap-1.5">
            <HiExclamationCircle className="text-base" /> Action Required ({actionItems.length})
          </span>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {actionItems.map((item) => (
              <Card
                key={item.id}
                className="p-4 border-l-4 border-l-amber-500 bg-amber-50/30 dark:bg-amber-950/20 flex items-center justify-between gap-4"
              >
                <div>
                  <h4 className="font-bold text-sm text-slate-900 dark:text-white">{item.title}</h4>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">{item.message}</p>
                </div>
                {item.type === 'submission_pending' ? (
                  <Link to="/participant/submission">
                    <Button size="sm" className="shrink-0 text-xs">
                      Submit Now
                    </Button>
                  </Link>
                ) : (
                  <Link to="/participant/team">
                    <Button variant="outline" size="sm" className="shrink-0 text-xs">
                      Manage Team
                    </Button>
                  </Link>
                )}
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* 4. Registered Hackathons List */}
      <Card className="p-6 space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="font-bold text-xl text-slate-900 dark:text-white flex items-center gap-2">
              <HiTrophy className="text-brand-600 dark:text-brand-400 text-xl" />
              My Registered Hackathons
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Active hackathon deadlines and status.
            </p>
          </div>
          <Badge variant="brand">{events.length} Enrolled</Badge>
        </div>

        {events.length === 0 ? (
          <div className="text-center py-10 space-y-3">
            <p className="text-slate-500 dark:text-slate-400 text-sm">You haven't registered for any hackathons yet.</p>
            <Link to="/">
              <Button size="sm">Explore Available Hackathons</Button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {events.map((evt) => (
              <Card key={evt._id} variant="default" className="p-6 flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between items-start">
                    <Badge variant="brand">{evt.theme}</Badge>
                    <CountdownTimer targetDate={evt.endDate} label="Deadline" />
                  </div>
                  <h3 className="font-bold text-lg text-slate-900 dark:text-white leading-snug">{evt.title}</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">{evt.description}</p>
                </div>

                <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end">
                  <Link to={`/hackathons/${evt._id}`}>
                    <Button size="sm" className="text-xs gap-1.5">
                      View Details <HiArrowRight className="text-xs" />
                    </Button>
                  </Link>
                </div>
              </Card>
            ))}
          </div>
        )}
      </Card>

      {/* 5. Team & Submission 2-Column Hub */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Team Roster Widget */}
        <Card className="p-6 space-y-6 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="font-bold text-xl text-slate-900 dark:text-white flex items-center gap-2">
                  <HiUserGroup className="text-brand-600 dark:text-brand-400 text-xl" />
                  Active Team Roster
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Your registered team members for active hackathons.
                </p>
              </div>
              {activeTeam && <Badge variant="success">{activeTeam.name}</Badge>}
            </div>

            {!activeTeam ? (
              <div className="text-center py-8 space-y-3">
                <p className="text-slate-500 dark:text-slate-400 text-sm">No active team registered.</p>
                <Link to="/participant/team">
                  <Button size="sm">Create / Join Team</Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {/* Leader Card */}
                {activeTeam.leader && (
                  <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-800 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 font-bold flex items-center justify-center text-xs">
                        👑
                      </div>
                      <div>
                        <p className="font-bold text-sm text-slate-900 dark:text-white">{activeTeam.leader?.name}</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">{activeTeam.leader?.email}</p>
                      </div>
                    </div>
                    <Badge variant="warning">Team Leader</Badge>
                  </div>
                )}

                {/* Other Members */}
                {teamMembers.map((m) => (
                  <div key={m._id} className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-800 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-brand-100 dark:bg-brand-950/60 text-brand-600 dark:text-brand-400 font-bold flex items-center justify-center text-xs">
                        {m.name?.[0]?.toUpperCase() || 'M'}
                      </div>
                      <div>
                        <p className="font-bold text-sm text-slate-900 dark:text-white">{m.name}</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">{m.email}</p>
                      </div>
                    </div>
                    <Badge variant="brand">Member</Badge>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end">
            <Link to="/participant/team">
              <Button variant="outline" size="sm" className="text-xs gap-1">
                Manage Team Workspace <HiArrowRight className="text-xs" />
              </Button>
            </Link>
          </div>
        </Card>

        {/* Project Submission Hub */}
        <Card className="p-6 space-y-6 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="font-bold text-xl text-slate-900 dark:text-white flex items-center gap-2">
                  <HiDocumentCheck className="text-brand-600 dark:text-brand-400 text-xl" />
                  Project Submission Hub
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Submission status and links for evaluation.
                </p>
              </div>

              {activeSubmission && (
                <Badge variant={activeSubmission.status === 'approved' ? 'success' : 'brand'} className="capitalize">
                  {activeSubmission.status}
                </Badge>
              )}
            </div>

            {!activeSubmission ? (
              <div className="p-8 rounded-2xl bg-amber-50/50 dark:bg-amber-950/20 border border-amber-200/80 dark:border-amber-800 text-center space-y-3">
                <p className="text-sm font-bold text-amber-800 dark:text-amber-300">
                  No project submitted yet.
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-400 max-w-xs mx-auto">
                  Submit your repository and live demo before the hackathon deadline.
                </p>
                <Link to="/participant/submission" className="inline-block pt-1">
                  <Button size="sm" className="shadow-md">
                    Submit Project Now
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-800 space-y-2">
                  <h4 className="font-extrabold text-base text-slate-900 dark:text-white">{activeSubmission.projectName}</h4>
                  <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-3 leading-relaxed">
                    {activeSubmission.solutionDescription}
                  </p>
                </div>

                <div className="space-y-2 text-xs font-medium">
                  {activeSubmission.githubRepoUrl && (
                    <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-800">
                      <span className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
                        <HiCodeBracket className="text-base text-slate-500" /> GitHub Repository
                      </span>
                      <HiCheckCircle className="text-emerald-500 text-base" />
                    </div>
                  )}
                  {activeSubmission.liveDemoUrl && (
                    <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-800">
                      <span className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
                        <HiGlobeAlt className="text-base text-slate-500" /> Live Demo Link
                      </span>
                      <HiCheckCircle className="text-emerald-500 text-base" />
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end">
            <Link to="/participant/submission">
              <Button size="sm" className="text-xs gap-1">
                {activeSubmission ? 'Edit Submission' : 'Submit Project'} <HiArrowRight className="text-xs" />
              </Button>
            </Link>
          </div>
        </Card>
      </div>

      {/* 6. Judge Feedback Section */}
      {reviews.length > 0 && (
        <Card className="p-6 space-y-6">
          <div>
            <h2 className="font-bold text-xl text-slate-900 dark:text-white flex items-center gap-2">
              <HiAcademicCap className="text-amber-500 text-xl" />
              Judge Evaluation Feedback & Rubric Scores
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Transparent feedback logged by assigned judges for your project.
            </p>
          </div>

          <div className="space-y-4">
            {reviews.map((rev) => (
              <div
                key={rev._id}
                className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-800 space-y-3"
              >
                <div className="flex justify-between items-center">
                  <span className="font-bold text-sm text-slate-900 dark:text-white">
                    Evaluated by: {rev.judge?.name || 'Judge Panel'}
                  </span>
                  <Badge variant="brand" className="font-mono text-xs">
                    Total Score: {rev.totalScore} pts
                  </Badge>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                  {rev.scores?.map((sc) => (
                    <div key={sc.criterion} className="p-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 text-center">
                      <p className="text-[10px] text-slate-400 font-semibold">{sc.criterion}</p>
                      <p className="font-extrabold text-slate-900 dark:text-white text-sm mt-0.5">{sc.marks} marks</p>
                    </div>
                  ))}
                </div>

                {rev.comments && (
                  <p className="text-xs text-slate-600 dark:text-slate-300 italic pt-2 border-t border-slate-200/80 dark:border-slate-800">
                    "{rev.comments}"
                  </p>
                )}
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Downloadable Certificate Modal */}
      {selectedCertificate && (
        <CertificateModal
          certificate={selectedCertificate}
          onClose={() => setSelectedCertificate(null)}
        />
      )}
    </div>
  );
};

export default ParticipantDashboard;
