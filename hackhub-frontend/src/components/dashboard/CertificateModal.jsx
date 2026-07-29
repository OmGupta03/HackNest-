import { useRef } from 'react';
import { HiTrophy, HiAcademicCap, HiPrinter, HiXMark } from 'react-icons/hi2';
import Button from '../common/Button';

const CertificateModal = ({ certificate, onClose }) => {
  const printRef = useRef(null);

  if (!certificate) return null;

  const handlePrint = () => {
    const content = printRef.current.innerHTML;
    const printWindow = window.open('', '_blank', 'height=600,width=800');
    printWindow.document.write(`
      <html>
        <head>
          <title>Certificate of Achievement - ${certificate.certificateId}</title>
          <script src="https://cdn.tailwindcss.com"></script>
          <style>
            @media print {
              body { -webkit-print-color-adjust: exact; }
            }
          </style>
        </head>
        <body className="p-8 bg-white text-slate-900 flex items-center justify-center min-h-screen">
          <div className="w-full border-8 border-double border-amber-600 p-8 rounded-3xl text-center font-sans">
            ${content}
          </div>
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
      printWindow.print();
    }, 500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl max-w-2xl w-full p-6 sm:p-8 space-y-6 relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-xl text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
        >
          <HiXMark className="text-xl" />
        </button>

        {/* Certificate Display Box */}
        <div
          ref={printRef}
          className="relative bg-gradient-to-br from-amber-50/50 via-white to-indigo-50/30 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 border-4 border-double border-amber-500/60 rounded-2xl p-8 text-center space-y-6 shadow-inner"
        >
          <div className="flex justify-center items-center gap-2">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-500 to-indigo-600 text-white flex items-center justify-center text-2xl shadow-lg">
              {certificate.isWinner ? <HiTrophy /> : <HiAcademicCap />}
            </div>
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-amber-600 dark:text-amber-400">
              Official Certificate of {certificate.isWinner ? 'Victory & Excellence' : 'Participation'}
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-1 tracking-tight">
              {certificate.hackathonTitle}
            </h2>
          </div>

          <div className="space-y-2">
            <p className="text-sm text-slate-500 dark:text-slate-400 italic">This is proudly presented to</p>
            <h3 className="text-2xl font-black text-slate-900 dark:text-white border-b-2 border-amber-500/40 inline-block pb-1 px-4">
              {certificate.participantName}
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-300 font-medium">
              Representing Team <span className="font-bold text-brand-600 dark:text-brand-400">{certificate.teamName}</span>
            </p>
          </div>

          {certificate.isWinner && (
            <div className="inline-block bg-amber-500/10 text-amber-600 dark:text-amber-400 px-4 py-1.5 rounded-full text-xs font-extrabold border border-amber-500/30">
              🏆 {certificate.winnerPlace === 1 ? '1st Place Champion' : certificate.winnerPlace === 2 ? '2nd Place Runner Up' : '3rd Place Winner'} ({certificate.prize})
            </div>
          )}

          <div className="pt-6 border-t border-slate-200/80 dark:border-slate-800 flex justify-between items-end text-xs text-slate-400">
            <div className="text-left font-mono">
              <p className="font-semibold text-slate-600 dark:text-slate-300">{certificate.certificateId}</p>
              <p>Issued: {new Date(certificate.issueDate).toLocaleDateString()}</p>
            </div>
            <div className="text-right">
              <p className="font-bold text-slate-700 dark:text-slate-300">{certificate.organizerName}</p>
              <p className="text-[10px] text-slate-400">Verified Platform Record</p>
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <Button variant="outline" size="sm" onClick={onClose}>
            Close
          </Button>
          <Button size="sm" onClick={handlePrint} className="gap-2">
            <HiPrinter className="text-base" /> Print / Save as PDF
          </Button>
        </div>
      </div>
    </div>
  );
};

export default CertificateModal;
