import FilePreviewModal from './FilePreviewModal';
import ShareModal from './ShareModal';
import RenameModal from './RenameModal';
import MoveToFolderModal from './MoveToFolderModal';
import ConfirmDialog from '../common/ConfirmDialog';

export default function FileModals({
  previewFile,
  setPreviewFile,
  shareFile,
  setShareFile,
  renameTarget,
  setRenameTarget,
  moveTarget,
  setMoveTarget,
  deleteTarget,
  setDeleteTarget,
  actions,
}) {
  return (
    <>
      <FilePreviewModal
        file={previewFile}
        onClose={() => setPreviewFile(null)}
        onDownload={actions.downloadFile}
      />

      <ShareModal
        file={shareFile}
        onClose={() => setShareFile(null)}
      />

      <RenameModal
        open={Boolean(renameTarget)}
        initialName={renameTarget?.fileName || ''}
        title="Rename File"
        onSave={async (newName) => {
          await actions.renameFile(renameTarget, newName);
          setRenameTarget(null);
        }}
        onClose={() => setRenameTarget(null)}
      />

      <MoveToFolderModal
        file={moveTarget}
        onMove={actions.moveFile}
        onClose={() => setMoveTarget(null)}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Move to Recycle Bin?"
        message={`"${deleteTarget?.fileName}" will be moved to the Recycle Bin. You can restore it anytime later.`}
        confirmLabel="Move to Trash"
        danger
        onConfirm={async () => {
          await actions.softDeleteFile(deleteTarget);
          setDeleteTarget(null);
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </>
  );
}
