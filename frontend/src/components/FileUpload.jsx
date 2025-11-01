import { useCallback, forwardRef } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload } from 'lucide-react';
import useFileStore from '../store/fileStore';
import { toast } from 'react-toastify';

const FileUpload = forwardRef(({ onUploadComplete, parent = null, isFolder = false }, ref) => {
  const { uploadFile } = useFileStore();

  const onDrop = useCallback(
    async (acceptedFiles) => {
      for (const file of acceptedFiles) {
        const result = await uploadFile(file, parent);
        if (!result.success) {
          toast.error(result.error || `Failed to upload ${file.name}`);
        }
      }
      if (onUploadComplete) {
        onUploadComplete();
      }
    },
    [parent, uploadFile, onUploadComplete]
  );

  const { getInputProps, isDragActive } = useDropzone({
    onDrop,
    noClick: true,
    noKeyboard: true,
  });

  const inputProps = getInputProps();

  return (
    <>
      <input
        {...inputProps}
        ref={ref}
        style={{ display: 'none' }}
        multiple
        {...(isFolder && { webkitdirectory: '', directory: '' })}
      />

      {isDragActive && (
        <div className="fixed inset-0 bg-onedrive-blue bg-opacity-90 flex items-center justify-center z-50">
          <div className="text-white text-center">
            <Upload className="h-16 w-16 mx-auto mb-4" />
            <p className="text-2xl font-semibold">Drop files here to upload</p>
          </div>
        </div>
      )}
    </>
  );
});

FileUpload.displayName = 'FileUpload';

export default FileUpload;
