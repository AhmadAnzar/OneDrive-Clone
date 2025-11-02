import { useEffect, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import useFileStore from '../store/fileStore';
import FileList from '../components/FileList';
import CommandBar from '../components/CommandBar';
import { Star, Upload } from 'lucide-react';
import { toast } from 'react-toastify';

function Starred() {
  const { fetchFiles, files, loading, uploadFile } = useFileStore();

  useEffect(() => {
    fetchFiles({ starred: 'true' });
  }, [fetchFiles]);

  // Drag and drop handler - uploads to root folder
  const onDrop = useCallback(
    async (acceptedFiles) => {
      if (acceptedFiles.length === 0) return;

      toast.info(`Uploading ${acceptedFiles.length} file(s) to My Files...`);

      for (const file of acceptedFiles) {
        const result = await uploadFile(file, null);
        if (!result.success) {
          toast.error(result.error || `Failed to upload ${file.name}`);
        }
      }

      toast.success('Files uploaded successfully!');
    },
    [uploadFile]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    noClick: true,
    noKeyboard: true,
  });

  return (
    <div className="flex flex-col h-full" {...getRootProps()}>
      <input {...getInputProps()} />

      <CommandBar showBreadcrumb={false} showActions={false} />

      <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
        <h1 className="text-2xl font-semibold text-gray-900 dark:text-white flex items-center">
          <Star className="h-6 w-6 mr-2 text-yellow-500 fill-current" />
          Starred files
        </h1>
      </div>

      <div className="flex-1 overflow-y-auto px-6 py-6">
        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="spinner"></div>
          </div>
        ) : files.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-center">
            <Star className="h-16 w-16 text-gray-300 dark:text-gray-600 mb-4" />
            <p className="text-gray-500 dark:text-gray-400 text-lg font-medium">
              No starred files yet
            </p>
            <p className="text-gray-400 dark:text-gray-500 text-sm mt-1">
              Star your important files to find them quickly
            </p>
          </div>
        ) : (
          <FileList files={files} />
        )}
      </div>

      {/* Drag and Drop Overlay */}
      {isDragActive && (
        <div className="fixed inset-0 bg-onedrive-blue bg-opacity-90 flex items-center justify-center z-50 pointer-events-none">
          <div className="text-white text-center">
            <Upload className="h-20 w-20 mx-auto mb-4 animate-bounce" />
            <p className="text-3xl font-semibold mb-2">Drop files here to upload</p>
            <p className="text-lg opacity-90">Files will be uploaded to My Files</p>
          </div>
        </div>
      )}
    </div>
  );
}

export default Starred;
