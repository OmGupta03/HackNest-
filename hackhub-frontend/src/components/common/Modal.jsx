import Button from './Button';

const Modal = ({
  open,
  isOpen,
  title,
  message,
  children,
  confirmLabel = 'Confirm',
  danger = false,
  onConfirm,
  onCancel,
  onClose,
}) => {
  const isVisible = open !== undefined ? open : isOpen;
  const handleClose = onCancel || onClose;

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl shadow-2xl max-w-md w-full p-6 text-slate-900 dark:text-slate-100 animate-fade-in-up">
        {title && <h2 className="font-bold text-lg mb-2 text-slate-900 dark:text-white">{title}</h2>}
        {message && <p className="text-sm text-slate-600 dark:text-slate-400 mb-4 leading-relaxed">{message}</p>}
        {children}
        {(onConfirm || handleClose) && !children && (
          <div className="flex justify-end gap-3 mt-6">
            {handleClose && (
              <Button variant="ghost" size="sm" onClick={handleClose}>
                Cancel
              </Button>
            )}
            {onConfirm && (
              <Button variant={danger ? 'danger' : 'primary'} size="sm" onClick={onConfirm}>
                {confirmLabel}
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Modal;
