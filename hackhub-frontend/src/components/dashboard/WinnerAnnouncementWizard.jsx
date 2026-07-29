import { useState } from 'react';
import { HiTrophy, HiSparkles, HiCheckCircle, HiXMark } from 'react-icons/hi2';
import Button from '../common/Button';
import Input from '../common/Input';
import Select from '../common/Select';
import { useToast } from '../../hooks/useToast';

const WinnerAnnouncementWizard = ({ hackathon, submissions = [], onPublish, onClose }) => {
  const { showToast } = useToast();
  const [winners, setWinners] = useState([
    { place: 1, teamId: '', teamName: '', projectName: '', prize: '$5,000' },
    { place: 2, teamId: '', teamName: '', projectName: '', prize: '$2,500' },
    { place: 3, teamId: '', teamName: '', projectName: '', prize: '$1,000' },
  ]);
  const [loading, setLoading] = useState(false);

  const handleSelectTeam = (placeIndex, teamId) => {
    const selectedSub = submissions.find((s) => s.team && s.team._id === teamId);
    setWinners((prev) =>
      prev.map((w, idx) => {
        if (idx === placeIndex) {
          return {
            ...w,
            teamId: teamId,
            teamName: selectedSub ? selectedSub.team.name : '',
            projectName: selectedSub ? selectedSub.projectName : '',
          };
        }
        return w;
      })
    );
  };

  const handlePrizeChange = (placeIndex, prize) => {
    setWinners((prev) =>
      prev.map((w, idx) => (idx === placeIndex ? { ...w, prize } : w))
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validWinners = winners.filter((w) => w.teamId && w.projectName);
    if (validWinners.length === 0) {
      showToast('Please select at least 1st place winning team', 'warning');
      return;
    }

    setLoading(true);
    try {
      await onPublish(validWinners);
      showToast('Winner announcement published successfully!', 'success');
      onClose();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl max-w-xl w-full p-6 sm:p-8 space-y-6 relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-xl text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
        >
          <HiXMark className="text-xl" />
        </button>

        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-amber-500/10 text-amber-500 flex items-center justify-center text-2xl">
            <HiTrophy />
          </div>
          <div>
            <h2 className="font-extrabold text-xl text-slate-900 dark:text-white">Winner Announcement Wizard</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Publish official winners for <span className="font-bold text-slate-800 dark:text-slate-200">{hackathon?.title}</span>.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {winners.map((win, idx) => (
            <div
              key={win.place}
              className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/80 space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-amber-500 text-white flex items-center justify-center text-xs font-black">
                    {win.place}
                  </span>
                  {win.place === 1 ? '1st Place Champion' : win.place === 2 ? '2nd Place Runner-Up' : '3rd Place Winner'}
                </span>
                <HiSparkles className="text-amber-400" />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1 block">Select Winning Team</label>
                  <Select
                    value={win.teamId}
                    onChange={(e) => handleSelectTeam(idx, e.target.value)}
                    className="!mb-0 text-xs"
                  >
                    <option value="">-- Choose Team --</option>
                    {submissions.map((sub) => (
                      <option key={sub._id} value={sub.team?._id}>
                        {sub.team?.name} ({sub.projectName})
                      </option>
                    ))}
                  </Select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1 block">Prize Reward</label>
                  <Input
                    value={win.prize}
                    onChange={(e) => handlePrizeChange(idx, e.target.value)}
                    placeholder="e.g. $5,000"
                    className="!mb-0 text-xs"
                  />
                </div>
              </div>
            </div>
          ))}

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
            <Button variant="outline" size="sm" type="button" onClick={onClose}>
              Cancel
            </Button>
            <Button size="sm" type="submit" disabled={loading} className="gap-2">
              <HiCheckCircle className="text-base" /> Publish Official Winners
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default WinnerAnnouncementWizard;
