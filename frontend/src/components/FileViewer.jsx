import { useState, useEffect } from 'react';
import { X, Download, ChevronLeft, ChevronRight, ZoomIn, ZoomOut } from 'lucide-react';
import { formatBytes } from '../utils/helpers';
import { fileAPI } from '../services/api';

function FileViewer({ file, onClose, onDownload, allFiles = [], onNavigate }) {
  const [zoom, setZoom] = useState(100);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [fileUrl, setFileUrl] = useState(null);
  const [textContent, setTextContent] = useState(null);

  const isImage = file.mimeType?.startsWith('image/');
  const isVideo = file.mimeType?.startsWith('video/');
  const isAudio = file.mimeType?.startsWith('audio/');
  const isPDF = file.mimeType?.includes('pdf');

  // Expanded text file detection
  const isText = file.mimeType?.startsWith('text/') ||
                 file.mimeType?.includes('javascript') ||
                 file.mimeType?.includes('json') ||
                 file.mimeType?.includes('xml') ||
                 file.mimeType?.includes('yaml') ||
                 file.mimeType?.includes('markdown') ||
                 file.name?.match(/\.(txt|md|json|js|jsx|ts|tsx|py|java|cpp|c|h|css|scss|html|xml|yaml|yml|sh|bash|sql|go|rs|rb|php|swift|kt|r)$/i);

  // Fetch file with authentication and create object URL or text content
  useEffect(() => {
    let objectUrl = null;

    const fetchFile = async () => {
      setIsLoading(true);
      setError(null);
      setTextContent(null);
      setFileUrl(null);

      try {
        const response = await fileAPI.downloadFile(file._id);

        // For text files, read as text
        if (isText) {
          const text = await new Blob([response.data]).text();
          setTextContent(text);
          setIsLoading(false);
        } else {
          // For binary files (images, videos, etc.), create object URL
          objectUrl = window.URL.createObjectURL(new Blob([response.data]));
          setFileUrl(objectUrl);
          setIsLoading(false);
        }
      } catch (err) {
        console.error('Error fetching file:', err);
        setError('Failed to load file');
        setIsLoading(false);
      }
    };

    fetchFile();

    // Cleanup function to revoke object URL
    return () => {
      if (objectUrl) {
        window.URL.revokeObjectURL(objectUrl);
      }
    };
  }, [file._id, isText]);

  // Find current file index and navigation helpers
  const currentIndex = allFiles.findIndex(f => f._id === file._id);
  const hasPrevious = currentIndex > 0;
  const hasNext = currentIndex < allFiles.length - 1;

  const handlePrevious = () => {
    if (hasPrevious && onNavigate) {
      onNavigate(allFiles[currentIndex - 1]);
      setZoom(100);
    }
  };

  const handleNext = () => {
    if (hasNext && onNavigate) {
      onNavigate(allFiles[currentIndex + 1]);
      setZoom(100);
    }
  };

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowLeft') {
        handlePrevious();
      } else if (e.key === 'ArrowRight') {
        handleNext();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentIndex, allFiles]);

  const handleZoomIn = () => {
    setZoom(prev => Math.min(prev + 25, 200));
  };

  const handleZoomOut = () => {
    setZoom(prev => Math.max(prev - 25, 25));
  };

  // Get file extension for syntax highlighting
  const getFileExtension = () => {
    const match = file.name?.match(/\.([^.]+)$/);
    return match ? match[1].toLowerCase() : '';
  };

  const renderContent = () => {
    // Render text content
    if (isText && textContent !== null) {
      const extension = getFileExtension();
      const isMarkdown = extension === 'md' || extension === 'markdown';

      return (
        <div className="w-full h-full overflow-auto bg-white dark:bg-gray-900">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            {/* File info header */}
            <div className="mb-6 pb-4 border-b border-gray-200 dark:border-gray-700 sticky top-0 bg-white dark:bg-gray-900 z-10">
              <h2 className="text-xl sm:text-2xl font-semibold text-gray-900 dark:text-white mb-1">{file.name}</h2>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {formatBytes(file.size)} • {textContent.split('\n').length} lines
                {extension && ` • ${extension.toUpperCase()}`}
              </p>
            </div>

            {/* Text content */}
            <div className="bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
              <pre className="p-4 sm:p-6 text-xs sm:text-sm leading-relaxed whitespace-pre-wrap break-words overflow-x-auto">
                <code className={`language-${extension} text-gray-800 dark:text-gray-200 font-mono`}>
                  {textContent}
                </code>
              </pre>
            </div>
          </div>
        </div>
      );
    }

    if (!fileUrl) {
      return null;
    }

    if (isImage) {
      return (
        <div className="w-full h-full overflow-auto bg-gray-50 dark:bg-gray-900">
          <div className="min-h-full flex items-center justify-center p-4">
            <img
              src={fileUrl}
              alt={file.name}
              className="max-w-full h-auto"
              style={{ transform: `scale(${zoom / 100})`, transition: 'transform 0.2s' }}
              onError={() => {
                setError('Failed to load image');
              }}
            />
          </div>
        </div>
      );
    }

    if (isVideo) {
      return (
        <div className="w-full h-full flex items-center justify-center bg-black overflow-auto">
          <video
            controls
            className="max-w-full max-h-full"
            src={fileUrl}
            onError={() => {
              setError('Failed to load video');
            }}
          >
            Your browser does not support the video tag.
          </video>
        </div>
      );
    }

    if (isAudio) {
      return (
        <div className="w-full h-full overflow-auto">
          <div className="min-h-full flex items-center justify-center bg-gradient-to-br from-purple-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 p-8">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-8 max-w-md w-full">
              <div className="text-center mb-6">
                <div className="w-24 h-24 mx-auto bg-gradient-to-br from-purple-500 to-blue-500 rounded-full flex items-center justify-center mb-4">
                  <svg className="w-12 h-12 text-white" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M18 3a1 1 0 00-1.196-.98l-10 2A1 1 0 006 5v9.114A4.369 4.369 0 005 14c-1.657 0-3 .895-3 2s1.343 2 3 2 3-.895 3-2V7.82l8-1.6v5.894A4.37 4.37 0 0015 12c-1.657 0-3 .895-3 2s1.343 2 3 2 3-.895 3-2V3z" />
                  </svg>
                </div>
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">{file.name}</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">{formatBytes(file.size)}</p>
              </div>
              <audio
                controls
                className="w-full"
                src={fileUrl}
                onError={() => {
                  setError('Failed to load audio');
                }}
              >
                Your browser does not support the audio tag.
              </audio>
            </div>
          </div>
        </div>
      );
    }

    if (isPDF) {
      return (
        <div className="w-full h-full overflow-hidden">
          <iframe
            src={fileUrl}
            className="w-full h-full border-0"
            title={file.name}
            onError={() => {
              setError('Failed to load PDF');
            }}
          />
        </div>
      );
    }

    // For other file types, show preview not available
    return (
      <div className="w-full h-full overflow-auto bg-gray-50 dark:bg-gray-900">
        <div className="min-h-full flex items-center justify-center p-8">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-8 max-w-md w-full text-center">
            <div className="w-20 h-20 mx-auto bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center mb-4">
              <svg className="w-10 h-10 text-gray-400 dark:text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">{file.name}</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">{formatBytes(file.size)}</p>
            <p className="text-gray-600 dark:text-gray-400 mb-6">Preview not available for this file type</p>
            <button
              onClick={() => onDownload(file)}
              className="inline-flex items-center px-4 py-2 bg-onedrive-blue text-white rounded-lg hover:bg-blue-600 transition-colors"
            >
              <Download className="w-4 h-4 mr-2" />
              Download File
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-50 bg-black bg-opacity-90 flex flex-col">
      {/* Header */}
      <div className="bg-gray-900 text-white px-4 py-3 flex items-center justify-between">
        <div className="flex items-center space-x-4 flex-1 min-w-0">
          <h2 className="text-lg font-medium truncate">{file.name}</h2>
          <span className="text-sm text-gray-400">{formatBytes(file.size)}</span>
        </div>

        <div className="flex items-center space-x-2">
          {/* Zoom controls for images */}
          {isImage && (
            <>
              <button
                onClick={handleZoomOut}
                className="p-2 hover:bg-gray-800 rounded-lg transition-colors"
                title="Zoom out"
              >
                <ZoomOut className="w-5 h-5" />
              </button>
              <span className="text-sm px-2">{zoom}%</span>
              <button
                onClick={handleZoomIn}
                className="p-2 hover:bg-gray-800 rounded-lg transition-colors"
                title="Zoom in"
              >
                <ZoomIn className="w-5 h-5" />
              </button>
              <div className="w-px h-6 bg-gray-700 mx-2" />
            </>
          )}

          {/* Download button */}
          <button
            onClick={() => onDownload(file)}
            className="p-2 hover:bg-gray-800 rounded-lg transition-colors"
            title="Download"
          >
            <Download className="w-5 h-5" />
          </button>

          {/* Close button */}
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-800 rounded-lg transition-colors"
            title="Close (Esc)"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 relative overflow-hidden">
        {isLoading && (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-900 bg-opacity-50 z-10">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white" />
          </div>
        )}

        {error && (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-900 z-10">
            <div className="text-center">
              <p className="text-red-400 mb-4">{error}</p>
              <button
                onClick={() => onDownload(file)}
                className="inline-flex items-center px-4 py-2 bg-onedrive-blue text-white rounded-lg hover:bg-blue-600 transition-colors"
              >
                <Download className="w-4 h-4 mr-2" />
                Download File
              </button>
            </div>
          </div>
        )}

        <div className="h-full w-full">
          {!error && renderContent()}
        </div>

        {/* Navigation arrows */}
        {hasPrevious && (
          <button
            onClick={handlePrevious}
            className="absolute left-4 top-1/2 -translate-y-1/2 p-3 bg-black bg-opacity-50 hover:bg-opacity-75 rounded-full transition-all"
            title="Previous (Left Arrow)"
          >
            <ChevronLeft className="w-6 h-6 text-white" />
          </button>
        )}

        {hasNext && (
          <button
            onClick={handleNext}
            className="absolute right-4 top-1/2 -translate-y-1/2 p-3 bg-black bg-opacity-50 hover:bg-opacity-75 rounded-full transition-all"
            title="Next (Right Arrow)"
          >
            <ChevronRight className="w-6 h-6 text-white" />
          </button>
        )}
      </div>

      {/* Footer with file info */}
      {allFiles.length > 1 && (
        <div className="bg-gray-900 text-white px-4 py-2 text-center text-sm">
          {currentIndex + 1} of {allFiles.length}
        </div>
      )}
    </div>
  );
}

export default FileViewer;
