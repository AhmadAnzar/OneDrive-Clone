import { useState } from 'react';
import { X } from 'lucide-react';
import { createDocument } from '../services/api';
import useFileStore from '../store/fileStore';
import { toast } from 'react-toastify';

function CreateDocumentModal({ type, parent, onClose, onSuccess }) {
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const { fetchFiles } = useFileStore();

  const documentTypes = {
    word: {
      title: 'Word document',
      extension: '.docx',
      placeholder: 'Document',
      color: '#2B579A'
    },
    excel: {
      title: 'Excel workbook',
      extension: '.xlsx',
      placeholder: 'Workbook',
      color: '#217346'
    },
    powerpoint: {
      title: 'PowerPoint presentation',
      extension: '.pptx',
      placeholder: 'Presentation',
      color: '#D24726'
    },
    onenote: {
      title: 'OneNote notebook',
      extension: '.one',
      placeholder: 'Notebook',
      color: '#7719AA'
    },
    survey: {
      title: 'Excel survey',
      extension: '.xlsx',
      placeholder: 'Survey',
      color: '#217346'
    },
    text: {
      title: 'Text Document',
      extension: '.txt',
      placeholder: 'Document',
      color: '#605e5c'
    }
  };

  const docType = documentTypes[type] || documentTypes.text;

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!name.trim()) {
      toast.error('Please enter a document name');
      return;
    }

    try {
      setLoading(true);
      const fileName = name.trim() + docType.extension;

      await createDocument({
        name: fileName,
        type: type,
        parent: parent || null
      });

      toast.success(`${docType.title} created successfully`);

      if (onSuccess) {
        onSuccess();
      } else {
        fetchFiles({ parent: parent || null });
        onClose();
      }
    } catch (error) {
      console.error('Error creating document:', error);
      toast.error(error.response?.data?.error || 'Failed to create document');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000
    }}>
      <div style={{
        backgroundColor: 'white',
        borderRadius: '8px',
        width: '480px',
        maxWidth: '90%',
        boxShadow: '0 4px 20px rgba(0, 0, 0, 0.15)'
      }}>
        {/* Header */}
        <div style={{
          padding: '20px 24px',
          borderBottom: '1px solid #e5e5e5',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}>
          <h2 style={{
            fontSize: '18px',
            fontWeight: 600,
            color: '#323130',
            margin: 0
          }}>
            Create {docType.title}
          </h2>
          <button
            onClick={onClose}
            style={{
              border: 'none',
              background: 'none',
              cursor: 'pointer',
              padding: '4px',
              borderRadius: '4px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <X size={20} color="#605e5c" />
          </button>
        </div>

        {/* Content */}
        <form onSubmit={handleSubmit}>
          <div style={{ padding: '24px' }}>
            <label style={{
              display: 'block',
              fontSize: '14px',
              fontWeight: 600,
              color: '#323130',
              marginBottom: '8px'
            }}>
              Name
            </label>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={docType.placeholder}
                autoFocus
                style={{
                  flex: 1,
                  padding: '8px 12px',
                  border: '1px solid #8a8886',
                  borderRadius: '4px',
                  fontSize: '14px',
                  outline: 'none',
                  transition: 'border-color 0.1s'
                }}
                onFocus={(e) => e.target.style.borderColor = '#0078d4'}
                onBlur={(e) => e.target.style.borderColor = '#8a8886'}
              />
              <span style={{
                fontSize: '14px',
                color: '#605e5c',
                fontWeight: 500
              }}>
                {docType.extension}
              </span>
            </div>
          </div>

          {/* Footer */}
          <div style={{
            padding: '16px 24px',
            borderTop: '1px solid #e5e5e5',
            display: 'flex',
            justifyContent: 'flex-end',
            gap: '8px'
          }}>
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              style={{
                padding: '8px 20px',
                border: '1px solid #8a8886',
                borderRadius: '4px',
                backgroundColor: 'white',
                color: '#323130',
                fontSize: '14px',
                fontWeight: 500,
                cursor: 'pointer',
                transition: 'background-color 0.1s'
              }}
              onMouseEnter={(e) => !loading && (e.currentTarget.style.backgroundColor = '#f3f2f1')}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'white'}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || !name.trim()}
              style={{
                padding: '8px 20px',
                border: 'none',
                borderRadius: '4px',
                backgroundColor: loading || !name.trim() ? '#c8c6c4' : docType.color,
                color: 'white',
                fontSize: '14px',
                fontWeight: 500,
                cursor: loading || !name.trim() ? 'not-allowed' : 'pointer',
                transition: 'background-color 0.1s'
              }}
              onMouseEnter={(e) => {
                if (!loading && name.trim()) {
                  e.currentTarget.style.opacity = '0.9';
                }
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.opacity = '1';
              }}
            >
              {loading ? 'Creating...' : 'Create'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default CreateDocumentModal;
