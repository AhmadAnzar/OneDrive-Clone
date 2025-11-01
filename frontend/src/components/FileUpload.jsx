import { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload } from 'lucide-react';
import useFileStore from '../store/fileStore';
import { toast } from 'react-toastify';

function FileUpload({ onUploadComplete, parent = null }) {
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

  const { getRootProps, getInputProps, isDragActive, open } = useDropzone({
    onDrop,
    noClick: true,
    noKeyboard: true,
  });

  return (
    <>
      <button onClick={open} className="btn-primary flex items-center">
        <Upload className="h-4 w-4 mr-2" />
        Upload
      </button>

      <div {...getRootProps()}>
        <input {...getInputProps()} />
        {isDragActive && (
          <div className="fixed inset-0 bg-primary-500 bg-opacity-90 flex items-center justify-center z-50">
            <div className="text-white text-center">
              <Upload className="h-16 w-16 mx-auto mb-4" />
              <p className="text-2xl font-semibold">Drop files here to upload</p>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

export default FileUpload;
